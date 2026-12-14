import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { isValidObjectId, sanitizeImageList, slugifyText } from '@/lib/validation';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await dbConnect();

    const { id } = params;
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: 'Invalid product ID' },
        { status: 400 }
      );
    }

    const product = await Product.findById(id).lean();
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ product });
  } catch (error: any) {
    console.error('Admin product fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await dbConnect();

    const { id } = params;

    // Validate ObjectId format
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: 'Invalid product ID' },
        { status: 400 }
      );
    }

    const body = await request.json();

    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Whitelist allowed update fields (prevent mass assignment)
    const updates: Record<string, unknown> = {};

    if (typeof body.name === 'string' && body.name.trim()) {
      const trimmedName = body.name.trim();
      updates.name = trimmedName;
      if (trimmedName !== product.name) {
        const baseSlug = slugifyText(trimmedName) || `product-${Date.now()}`;
        let slug = baseSlug;
        const existingProduct = await Product.findOne({ slug, _id: { $ne: id } });
        if (existingProduct) {
          slug = `${baseSlug}-${Date.now()}`;
        }
        updates.slug = slug;
      }
    }

    if (typeof body.description === 'string' && body.description.trim()) {
      updates.description = body.description.trim();
    }

    if (body.category !== undefined) {
      if (body.category !== 'furniture' && body.category !== 'appliance') {
        return NextResponse.json(
          { error: 'Category must be furniture or appliance' },
          { status: 400 }
        );
      }
      updates.category = body.category;
    }

    if (typeof body.subcategory === 'string' && body.subcategory.trim()) {
      updates.subcategory = body.subcategory.trim();
    }

    if (body.monthlyRent !== undefined) {
      const rent = Number(body.monthlyRent);
      if (!Number.isFinite(rent) || rent < 0) {
        return NextResponse.json({ error: 'Invalid monthlyRent' }, { status: 400 });
      }
      updates.monthlyRent = rent;
    }

    if (body.securityDeposit !== undefined) {
      const deposit = Number(body.securityDeposit);
      if (!Number.isFinite(deposit) || deposit < 0) {
        return NextResponse.json({ error: 'Invalid securityDeposit' }, { status: 400 });
      }
      updates.securityDeposit = deposit;
    }

    if (body.totalStock !== undefined) {
      const newTotalStock = Number(body.totalStock);
      if (!Number.isInteger(newTotalStock) || newTotalStock < 0) {
        return NextResponse.json({ error: 'totalStock must be a non-negative integer' }, { status: 400 });
      }
      const delta = newTotalStock - product.totalStock;
      updates.totalStock = newTotalStock;
      updates.availableStock = Math.max(0, Math.min(newTotalStock, product.availableStock + delta));
    }

    if (body.brand !== undefined) {
      updates.brand = typeof body.brand === 'string' && body.brand.trim() ? body.brand.trim() : undefined;
    }

    if (body.condition !== undefined) {
      if (!['new', 'like-new', 'good'].includes(body.condition)) {
        return NextResponse.json({ error: 'Invalid condition' }, { status: 400 });
      }
      updates.condition = body.condition;
    }

    if (typeof body.city === 'string' && body.city.trim()) {
      updates.city = body.city.trim();
    }

    if (body.serviceableCities !== undefined) {
      if (!Array.isArray(body.serviceableCities)) {
        return NextResponse.json({ error: 'serviceableCities must be an array' }, { status: 400 });
      }
      const cleanedCities = body.serviceableCities
        .filter((c: unknown): c is string => typeof c === 'string')
        .map((c: string) => c.trim())
        .filter(Boolean);
      if (cleanedCities.length === 0) {
        return NextResponse.json({ error: 'At least one serviceable city is required' }, { status: 400 });
      }
      updates.serviceableCities = Array.from(new Set(cleanedCities));
    }

    if (typeof body.isTrending === 'boolean') {
      updates.isTrending = body.isTrending;
    }

    if (body.dimensions !== undefined) {
      updates.dimensions = typeof body.dimensions === 'string' && body.dimensions.trim() ? body.dimensions.trim() : undefined;
    }

    if (body.features !== undefined) {
      if (!Array.isArray(body.features)) {
        return NextResponse.json({ error: 'Features must be an array' }, { status: 400 });
      }
      updates.features = body.features
        .filter((f: unknown): f is string => typeof f === 'string')
        .map((f: string) => f.trim())
        .filter(Boolean)
        .slice(0, 30);
    }

    if (body.images !== undefined) {
      const sanitized = sanitizeImageList(body.images);
      if (!sanitized) {
        return NextResponse.json(
          { error: 'Invalid image URLs or oversized image payload' },
          { status: 400 }
        );
      }
      updates.images = sanitized.length > 0 ? sanitized : ['/images/placeholder.svg'];
    }

    if (typeof body.isActive === 'boolean') {
      updates.isActive = body.isActive;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    return NextResponse.json(updatedProduct);
  } catch (error: any) {
    console.error('Product update error:', error);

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
      { error: 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await dbConnect();

    const { id } = params;

    // Validate ObjectId format
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: 'Invalid product ID' },
        { status: 400 }
      );
    }

    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Soft delete: set isActive to false
    product.isActive = false;
    await product.save();

    return NextResponse.json({ message: 'Product deleted successfully' });
  } catch (error: any) {
    console.error('Product delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}
