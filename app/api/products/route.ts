import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { MOCK_PRODUCTS } from '@/lib/mockData';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawCategory = searchParams.get('category')?.trim().toLowerCase() || '';
    const category =
      rawCategory === 'appliances'
        ? 'appliance'
        : rawCategory === 'furnitures'
        ? 'furniture'
        : rawCategory;
    const subcategory = searchParams.get('subcategory');
    const condition = searchParams.get('condition');
    const rawSearch = searchParams.get('search');
    const search = rawSearch ? rawSearch.trim().slice(0, 100) : null;
    const sort = searchParams.get('sort');
    const rawMinPrice = searchParams.get('minPrice');
    const rawMaxPrice = searchParams.get('maxPrice');
    const parsedPage = parseInt(searchParams.get('page') || '1', 10);
    const parsedLimit = parseInt(searchParams.get('limit') || '12', 10);
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(50, parsedLimit) : 12;
    const city = searchParams.get('city');

    const allowedCategories = ['furniture', 'appliance'];
    const allowedConditions = ['new', 'like-new', 'good'];
    const validCategory = category && allowedCategories.includes(category) ? category : null;
    const validCondition = condition && allowedConditions.includes(condition) ? condition : null;
    const parsedMinPrice = rawMinPrice !== null ? Number(rawMinPrice) : NaN;
    const parsedMaxPrice = rawMaxPrice !== null ? Number(rawMaxPrice) : NaN;
    const minPriceVal = Number.isFinite(parsedMinPrice) && parsedMinPrice >= 0 ? parsedMinPrice : null;
    const maxPriceVal = Number.isFinite(parsedMaxPrice) && parsedMaxPrice >= 0 ? parsedMaxPrice : null;

    try {
      await dbConnect();

      const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const filter: Record<string, unknown> = { isActive: true };
      if (validCategory) filter.category = validCategory;
      if (subcategory) {
        const sub = escapeRegex(subcategory.replace(/-/g, ' ').trim().slice(0, 60));
        filter.subcategory = { $regex: new RegExp(`^${sub}$`, 'i') };
      }
      if (validCondition) filter.condition = validCondition;
      if (search) {
        const searchRegex = new RegExp(escapeRegex(search), 'i');
        filter.$or = [
          { name: searchRegex },
          { description: searchRegex },
          { brand: searchRegex },
          { subcategory: searchRegex },
        ];
      }
      if (city) filter.city = { $regex: new RegExp(`^${escapeRegex(city.trim().slice(0, 60))}$`, 'i') };
      if (minPriceVal !== null || maxPriceVal !== null) {
        const priceFilter: Record<string, number> = {};
        if (minPriceVal !== null) priceFilter.$gte = minPriceVal;
        if (maxPriceVal !== null) priceFilter.$lte = maxPriceVal;
        filter.monthlyRent = priceFilter;
      }

      let sortOption: { [key: string]: 1 | -1 } = { createdAt: -1 };
      switch (sort) {
        case 'price-asc':
        case 'price_asc':
          sortOption = { monthlyRent: 1 };
          break;
        case 'price-desc':
        case 'price_desc':
          sortOption = { monthlyRent: -1 };
          break;
        case 'newest':
          sortOption = { createdAt: -1 };
          break;
        case 'name':
          sortOption = { name: 1 };
          break;
      }

      const skip = (page - 1) * limit;
      const [products, total] = await Promise.all([
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Product.find(filter).sort(sortOption as any).skip(skip).limit(limit).lean(),
        Product.countDocuments(filter),
      ]);

      return NextResponse.json({ products, total, page, totalPages: Math.ceil(total / limit) });
    } catch (dbErr: any) {
      console.error('MongoDB products error:', dbErr?.message || dbErr);
      // ── Offline / no-DB fallback: serve rich mock data ──────────────────
      let results = [...MOCK_PRODUCTS];
      if (validCategory) results = results.filter((p) => p.category === validCategory);
      if (subcategory) {
        const normalizedSub = subcategory.replace(/-/g, ' ').trim().toLowerCase();
        results = results.filter((p) => p.subcategory.toLowerCase() === normalizedSub);
      }
      if (validCondition) results = results.filter((p) => p.condition === validCondition);
      if (search) {
        const q = search.toLowerCase();
        results = results.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            (p.brand && p.brand.toLowerCase().includes(q))
        );
      }
      if (minPriceVal !== null) results = results.filter((p) => p.monthlyRent >= minPriceVal);
      if (maxPriceVal !== null) results = results.filter((p) => p.monthlyRent <= maxPriceVal);
      if (city) results = results.filter((p) => p.city.toLowerCase() === city.trim().toLowerCase());

      switch (sort) {
        case 'price-asc':
        case 'price_asc':
          results.sort((a, b) => a.monthlyRent - b.monthlyRent);
          break;
        case 'price-desc':
        case 'price_desc':
          results.sort((a, b) => b.monthlyRent - a.monthlyRent);
          break;
        case 'name':
          results.sort((a, b) => a.name.localeCompare(b.name));
          break;
      }

      const total = results.length;
      const paged = results.slice((page - 1) * limit, page * limit);
      return NextResponse.json({ products: paged, total, page, totalPages: Math.ceil(total / limit), source: 'mock' });
    }
  } catch (error) {
    console.error('Products fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
