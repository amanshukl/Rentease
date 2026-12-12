import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import Product from '@/models/Product';
import User from '@/models/User';
import { calculateRentalPrice } from '@/lib/utils';
import { isValidObjectId } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    // Build query
    const filter: Record<string, unknown> = { user: session.user.id };
    if (status && ['pending', 'active', 'completed', 'cancelled'].includes(status)) {
      filter.status = status;
    }

    // Admin sees all orders; users see only their own
    if (session.user.role === 'admin') {
      delete filter.user;
    }

    const orders = await Order.find(filter)
      .populate('items.product', 'name slug images monthlyRent category')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ orders });
  } catch (error: any) {
    console.error('Orders fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    await dbConnect();

    const body = await request.json();
    const { items, deliveryAddress } = body ?? {};

    // Validate request body
    if (!items || !Array.isArray(items) || items.length === 0 || items.length > 50) {
      return NextResponse.json(
        { error: 'Between 1 and 50 items are required' },
        { status: 400 }
      );
    }

    if (
      !deliveryAddress ||
      typeof deliveryAddress.street !== 'string' ||
      typeof deliveryAddress.city !== 'string' ||
      typeof deliveryAddress.state !== 'string' ||
      typeof deliveryAddress.pincode !== 'string'
    ) {
      return NextResponse.json(
        { error: 'Complete delivery address is required (street, city, state, pincode)' },
        { status: 400 }
      );
    }

    const sanitizedAddress = {
      street: deliveryAddress.street.trim(),
      city: deliveryAddress.city.trim(),
      state: deliveryAddress.state.trim(),
      pincode: deliveryAddress.pincode.trim(),
    };

    if (!sanitizedAddress.city || !sanitizedAddress.state) {
      return NextResponse.json(
        { error: 'City and state are required' },
        { status: 400 }
      );
    }

    if (sanitizedAddress.street.length < 10) {
      return NextResponse.json(
        { error: 'Street address must be at least 10 characters' },
        { status: 400 }
      );
    }

    if (!/^[0-9]{6}$/.test(sanitizedAddress.pincode)) {
      return NextResponse.json(
        { error: 'Pincode must be a valid 6-digit number' },
        { status: 400 }
      );
    }

    // Pre-validate all items before touching inventory
    const validatedInputs: Array<{ productId: string; tenure: number; quantity: number }> = [];
    for (const item of items) {
      const { productId, tenure, quantity } = item ?? {};

      if (!isValidObjectId(productId)) {
        return NextResponse.json(
          { error: 'Invalid product ID in cart' },
          { status: 400 }
        );
      }

      const parsedTenure = Number(tenure);
      if (![3, 6, 12].includes(parsedTenure)) {
        return NextResponse.json(
          { error: 'Tenure must be 3, 6, or 12 months' },
          { status: 400 }
        );
      }

      const parsedQty = Number(quantity);
      if (!Number.isInteger(parsedQty) || parsedQty < 1 || parsedQty > 50) {
        return NextResponse.json(
          { error: 'Quantity must be an integer between 1 and 50' },
          { status: 400 }
        );
      }

      validatedInputs.push({
        productId,
        tenure: parsedTenure,
        quantity: parsedQty,
      });
    }

    // Atomically reserve stock for each item with rollback on failure
    const orderItems: Array<{
      product: unknown;
      productName: string;
      monthlyRent: number;
      tenure: number;
      quantity: number;
      securityDeposit: number;
    }> = [];
    const reservedStock: Array<{ productId: string; quantity: number }> = [];
    let totalMonthlyRent = 0;
    let totalSecurityDeposit = 0;

    const rollbackStock = async () => {
      for (const entry of reservedStock) {
        await Product.findByIdAndUpdate(entry.productId, {
          $inc: { availableStock: entry.quantity },
        });
      }
    };

    for (const item of validatedInputs) {
      const reservedProduct = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          isActive: true,
          availableStock: { $gte: item.quantity },
        },
        { $inc: { availableStock: -item.quantity } },
        { new: true }
      );

      if (!reservedProduct) {
        await rollbackStock();
        const existing = await Product.findById(item.productId).select('name isActive availableStock').lean();
        if (!existing || !existing.isActive) {
          return NextResponse.json(
            { error: `Product not found: ${item.productId}` },
            { status: 404 }
          );
        }
        return NextResponse.json(
          { error: `Insufficient stock for ${existing.name}. Available: ${existing.availableStock}` },
          { status: 400 }
        );
      }

      reservedStock.push({ productId: item.productId, quantity: item.quantity });

      const monthlyRent = calculateRentalPrice(reservedProduct.monthlyRent, item.tenure);
      const itemMonthlyTotal = monthlyRent * item.quantity;
      const itemDepositTotal = reservedProduct.securityDeposit * item.quantity;

      orderItems.push({
        product: reservedProduct._id,
        productName: reservedProduct.name,
        monthlyRent,
        tenure: item.tenure,
        quantity: item.quantity,
        securityDeposit: reservedProduct.securityDeposit,
      });

      totalMonthlyRent += itemMonthlyTotal;
      totalSecurityDeposit += itemDepositTotal;
    }

    // Calculate dates
    const startDate = new Date();
    const maxTenure = Math.max(...validatedInputs.map((item) => item.tenure));
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + maxTenure);

    let order;
    try {
      order = await Order.create({
        user: session.user.id,
        items: orderItems,
        totalMonthlyRent,
        totalSecurityDeposit,
        status: 'pending',
        deliveryAddress: sanitizedAddress,
        startDate,
        endDate,
      });
    } catch (createErr) {
      await rollbackStock();
      throw createErr;
    }

    // Clear user's cart
    await User.findByIdAndUpdate(session.user.id, {
      $set: { cart: [] },
    });

    // Populate and return the created order
    const populatedOrder = await Order.findById(order._id)
      .populate('items.product', 'name slug images monthlyRent category')
      .lean();

    return NextResponse.json({ order: populatedOrder }, { status: 201 });
  } catch (error: any) {
    console.error('Order creation error:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(
        (err: any) => err.message
      );
      return NextResponse.json(
        { error: messages.join(', ') },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
