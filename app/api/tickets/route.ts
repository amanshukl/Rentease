import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Ticket from '@/models/Ticket';
import Order from '@/models/Order';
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

    // Build query: admin gets all tickets, users get only their own
    const filter: Record<string, unknown> = {};
    if (session.user.role !== 'admin') {
      filter.user = session.user.id;
    }
    if (status && ['open', 'in-progress', 'resolved', 'closed'].includes(status)) {
      filter.status = status;
    }

    const tickets = await Ticket.find(filter)
      .populate('order', 'status totalMonthlyRent startDate endDate')
      .populate('product', 'name slug images category')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ tickets });
  } catch (error: any) {
    console.error('Tickets fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tickets' },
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
    const { orderId, productId, subject, description, type, priority } = body ?? {};

    // Validate required fields and types
    if (
      !isValidObjectId(orderId) ||
      !isValidObjectId(productId) ||
      typeof subject !== 'string' ||
      typeof description !== 'string' ||
      typeof type !== 'string' ||
      !subject.trim() ||
      !description.trim()
    ) {
      return NextResponse.json(
        { error: 'Valid orderId, productId, subject, description, and type are required' },
        { status: 400 }
      );
    }

    // Validate type
    const validTypes = ['maintenance', 'return', 'complaint', 'other'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: `Type must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate priority if provided
    let safePriority = 'medium';
    if (priority !== undefined) {
      const validPriorities = ['low', 'medium', 'high'];
      if (typeof priority !== 'string' || !validPriorities.includes(priority)) {
        return NextResponse.json(
          { error: `Priority must be one of: ${validPriorities.join(', ')}` },
          { status: 400 }
        );
      }
      safePriority = priority;
    }

    // Verify the order belongs to the user and contains the productId
    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    if (order.user.toString() !== session.user.id) {
      return NextResponse.json(
        { error: 'Not authorized to create a ticket for this order' },
        { status: 403 }
      );
    }

    const orderHasProduct = order.items.some(
      (item) => item.product.toString() === productId
    );
    if (!orderHasProduct) {
      return NextResponse.json(
        { error: 'Selected product does not belong to this order' },
        { status: 400 }
      );
    }

    // Create ticket
    const ticket = await Ticket.create({
      user: session.user.id,
      order: orderId,
      product: productId,
      subject: subject.trim(),
      description: description.trim(),
      type,
      priority: safePriority,
    });

    // Populate and return the created ticket
    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('order', 'status totalMonthlyRent startDate endDate')
      .populate('product', 'name slug images category')
      .lean();

    return NextResponse.json(populatedTicket, { status: 201 });
  } catch (error: any) {
    console.error('Ticket creation error:', error);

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
      { error: 'Failed to create ticket' },
      { status: 500 }
    );
  }
}
