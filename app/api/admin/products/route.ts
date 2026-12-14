import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { sanitizeImageList, slugifyText } from '@/lib/validation';

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const rawSearch = searchParams.get('search');
    const search = rawSearch ? rawSearch.trim().slice(0, 100) : null;
    const category = searchParams.get('category');

    // Build query filter (include inactive products for admin)
    const filter: Record<string, unknown> = {};

    if (search) {
      filter.$text = { $search: search };
    }

    if (category === 'furniture' || category === 'appliance') {
      filter.category = category;
    }

    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ products });
  } catch (error: any) {
    console.error('Admin products fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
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

    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await dbConnect();

    const body = await request.json();

    // Whitelist & validate fields (prevent mass assignment)
    const {
      name,
      description,
      category,
      subcategory,
      monthlyRent,
      securityDeposit,
      totalStock,
      brand,
      condition,
      city,
      serviceableCities,
      isTrending,
      dimensions,
      features,
      images,
    } = body ?? {};

    if (
      typeof name !== 'string' ||
      typeof description !== 'string' ||
      typeof category !== 'string' ||
      typeof subcategory !== 'string' ||
      !name.trim() ||
      !description.trim() ||
      !subcategory.trim() ||
      monthlyRent === undefined ||
      securityDeposit === undefined ||
      totalStock === undefined
    ) {
      return NextResponse.json(
        { error: 'name, description, category, subcategory, monthlyRent, securityDeposit, and totalStock are required' },
        { status: 400 }
      );
    }

    if (category !== 'furniture' && category !== 'appliance') {
      return NextResponse.json(
        { error: 'Category must be furniture or appliance' },
        { status: 400 }
      );
    }

    const parsedRent = Number(monthlyRent);
    const parsedDeposit = Number(securityDeposit);
    const parsedStock = Number(totalStock);

    if (
      !Number.isFinite(parsedRent) || parsedRent < 0 ||
      !Number.isFinite(parsedDeposit) || parsedDeposit < 0 ||
      !Number.isInteger(parsedStock) || parsedStock < 0
    ) {
      return NextResponse.json(
        { error: 'monthlyRent, securityDeposit, and totalStock must be valid non-negative numbers' },
        { status: 400 }
      );
    }

    const validConditions = ['new', 'like-new', 'good'];
    const safeCondition =
      typeof condition === 'string' && validConditions.includes(condition) ? condition : 'new';

    let safeImages = ['/images/placeholder.svg'];
    if (images !== undefined) {
      const sanitized = sanitizeImageList(images);
      if (!sanitized) {
        return NextResponse.json(
          { error: 'Invalid image URLs or oversized image payload' },
          { status: 400 }
        );
      }
      if (sanitized.length > 0) safeImages = sanitized;
    }

    const safeFeatures = Array.isArray(features)
      ? features.filter((f): f is string => typeof f === 'string').map((f) => f.trim()).filter(Boolean).slice(0, 30)
      : [];

    // Auto-generate slug from name
    const baseSlug = slugifyText(name) || `product-${Date.now()}`;

    // Ensure slug uniqueness by appending a timestamp if needed
    let slug = baseSlug;
    const existingProduct = await Product.findOne({ slug });
    if (existingProduct) {
      slug = `${baseSlug}-${Date.now()}`;
    }

    const safeCity = typeof city === 'string' && city.trim() ? city.trim() : 'Bengaluru';
    const baseCities = ['Delhi', 'Noida', 'Ghaziabad', 'Bengaluru'];
    const safeServiceableCities = Array.isArray(serviceableCities)
      ? serviceableCities
          .filter((c): c is string => typeof c === 'string')
          .map((c) => c.trim())
          .filter(Boolean)
      : Array.from(new Set([...baseCities, safeCity]));

    const product = await Product.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      category,
      subcategory: subcategory.trim(),
      monthlyRent: parsedRent,
      securityDeposit: parsedDeposit,
      totalStock: parsedStock,
      availableStock: parsedStock,
      brand: typeof brand === 'string' && brand.trim() ? brand.trim() : undefined,
      condition: safeCondition,
      city: safeCity,
      serviceableCities: safeServiceableCities.length ? safeServiceableCities : baseCities,
      isTrending: typeof isTrending === 'boolean' ? isTrending : false,
      dimensions: typeof dimensions === 'string' && dimensions.trim() ? dimensions.trim() : undefined,
      features: safeFeatures,
      images: safeImages,
      isActive: true,
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    console.error('Product creation error:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(
        (err: any) => err.message
      );
      return NextResponse.json(
        { error: messages.join(', ') },
        { status: 400 }
      );
    }

    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'A product with this slug already exists' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}
