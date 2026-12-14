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
      const filterConditions: Record<string, unknown>[] = [{ isActive: true }];
      if (validCategory) filterConditions.push({ category: validCategory });
      if (subcategory) {
        const sub = escapeRegex(subcategory.replace(/-/g, ' ').trim().slice(0, 60));
        filterConditions.push({ subcategory: { $regex: new RegExp(`^${sub}$`, 'i') } });
      }
      if (validCondition) filterConditions.push({ condition: validCondition });
      if (search) {
        const searchRegex = new RegExp(escapeRegex(search), 'i');
        filterConditions.push({
          $or: [
            { name: searchRegex },
            { description: searchRegex },
            { brand: searchRegex },
            { subcategory: searchRegex },
          ],
        });
      }
      if (city) {
        const trimmedCity = city.trim().slice(0, 60);
        const lowerCity = trimmedCity.toLowerCase();
        const cityRegexes =
          lowerCity === 'bengaluru' || lowerCity === 'bangalore'
            ? [/^Bengaluru$/i, /^Bangalore$/i]
            : [new RegExp(`^${escapeRegex(trimmedCity)}$`, 'i')];
        const isDefaultCity = ['delhi', 'noida', 'ghaziabad', 'bengaluru', 'bangalore'].includes(
          lowerCity
        );

        filterConditions.push({
          $or: [
            { serviceableCities: { $in: cityRegexes } },
            ...(isDefaultCity
              ? [{ serviceableCities: { $exists: false } }, { serviceableCities: { $size: 0 } }]
              : []),
          ],
        });
      }
      if (minPriceVal !== null || maxPriceVal !== null) {
        const priceFilter: Record<string, number> = {};
        if (minPriceVal !== null) priceFilter.$gte = minPriceVal;
        if (maxPriceVal !== null) priceFilter.$lte = maxPriceVal;
        filterConditions.push({ monthlyRent: priceFilter });
      }

      const filter =
        filterConditions.length === 1 ? filterConditions[0] : { $and: filterConditions };

      let sortOption: { [key: string]: 1 | -1 } = { isTrending: -1, createdAt: -1 };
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
        Product.find(filter).sort(sortOption).skip(skip).limit(limit).lean(),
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
            (p.brand && p.brand.toLowerCase().includes(q)) ||
            p.subcategory.toLowerCase().includes(q)
        );
      }
      if (minPriceVal !== null) results = results.filter((p) => p.monthlyRent >= minPriceVal);
      if (maxPriceVal !== null) results = results.filter((p) => p.monthlyRent <= maxPriceVal);
      if (city) {
        const lowerCity = city.trim().toLowerCase();
        const cityAliases =
          lowerCity === 'bengaluru' || lowerCity === 'bangalore'
            ? ['bengaluru', 'bangalore']
            : [lowerCity];
        results = results.filter((p) =>
          p.serviceableCities.some((c) => cityAliases.includes(c.toLowerCase()))
        );
      }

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
