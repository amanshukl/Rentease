'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Package,
  Loader2,
  MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ProductCard from '@/components/ProductCard';
import { cn } from '@/lib/utils';

const CATEGORIES = [
  { label: 'All', value: '' },
  { label: 'Furniture', value: 'furniture' },
  { label: 'Appliances', value: 'appliance' },
];

const SUBCATEGORIES: Record<string, string[]> = {
  furniture: ['bed', 'sofa', 'table', 'chair', 'wardrobe', 'bookshelf', 'desk'],
  appliance: ['refrigerator', 'washing-machine', 'tv', 'ac', 'microwave', 'geyser', 'water-purifier'],
};

const CONDITIONS = [
  { label: 'All', value: '' },
  { label: 'Brand New', value: 'new' },
  { label: 'Like New', value: 'like-new' },
  { label: 'Good', value: 'good' },
];

const CITIES = [
  { label: 'All Cities', value: '' },
  { label: 'Delhi', value: 'Delhi' },
  { label: 'Noida', value: 'Noida' },
  { label: 'Ghaziabad', value: 'Ghaziabad' },
  { label: 'Gurugram', value: 'Gurugram' },
  { label: 'Bengaluru', value: 'Bengaluru' },
  { label: 'Mumbai', value: 'Mumbai' },
  { label: 'Hyderabad', value: 'Hyderabad' },
  { label: 'Pune', value: 'Pune' },
  { label: 'Chennai', value: 'Chennai' },
];

const SORT_OPTIONS = [
  { label: 'Relevance', value: '' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Newest First', value: 'newest' },
];

interface Product {
  _id: string;
  name: string;
  slug: string;
  category: string;
  subcategory: string;
  monthlyRent: number;
  securityDeposit: number;
  images: string[];
  brand?: string;
  city?: string;
  deliveryTime?: string;
  condition: 'new' | 'like-new' | 'good';
  availableStock: number;
}

function normalizeCategory(raw: string | null): string {
  const val = (raw || '').trim().toLowerCase();
  if (val === 'appliances') return 'appliance';
  if (val === 'furnitures') return 'furniture';
  return val;
}

function normalizeSubcategorySlug(raw: string | null): string {
  return (raw || '').trim().toLowerCase().replace(/\s+/g, '-');
}

interface FilterSidebarProps {
  category: string;
  subcategory: string;
  condition: string;
  city: string;
  hasActiveFilters: boolean;
  availableSubcategories: string[];
  onUpdateFilters: (updates: Record<string, string>) => void;
  onClearFilters: () => void;
}

function FilterSidebar({
  category,
  subcategory,
  condition,
  city,
  hasActiveFilters,
  availableSubcategories,
  onUpdateFilters,
  onClearFilters,
}: FilterSidebarProps) {
  const normalizedSub = normalizeSubcategorySlug(subcategory);

  return (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">
          Category
        </h3>
        <div className="space-y-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => onUpdateFilters({ category: cat.value, subcategory: '' })}
              className={cn(
                'block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                category === cat.value
                  ? 'bg-primary-50 text-primary-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Subcategory */}
      {availableSubcategories.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">
            Type
          </h3>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onUpdateFilters({ subcategory: '' })}
              className={cn(
                'block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                !normalizedSub
                  ? 'bg-primary-50 text-primary-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              )}
            >
              All Types
            </button>
            {availableSubcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => onUpdateFilters({ subcategory: sub })}
                className={cn(
                  'block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors capitalize',
                  normalizedSub === sub
                    ? 'bg-primary-50 text-primary-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                {sub.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Condition */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">
          Condition
        </h3>
        <div className="space-y-2">
          {CONDITIONS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => onUpdateFilters({ condition: c.value })}
              className={cn(
                'block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                condition === c.value
                  ? 'bg-primary-50 text-primary-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Service City */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-primary-600" />
          Service City
        </h3>
        <div className="space-y-1.5">
          {CITIES.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => onUpdateFilters({ city: c.value })}
              className={cn(
                'block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                city.toLowerCase() === c.value.toLowerCase()
                  ? 'bg-primary-50 text-primary-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="w-full btn-ghost text-red-600 hover:bg-red-50"
        >
          <X className="w-4 h-4 mr-2" />
          Clear All Filters
        </button>
      )}
    </div>
  );
}

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Derive active filter state directly from URL searchParams (single source of truth)
  const search = searchParams.get('search') || '';
  const category = normalizeCategory(searchParams.get('category'));
  const subcategory = searchParams.get('subcategory') || '';
  const condition = searchParams.get('condition') || '';
  const city = searchParams.get('city') || '';
  const sort = searchParams.get('sort') || '';
  const rawPage = parseInt(searchParams.get('page') || '1', 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const [searchInput, setSearchInput] = useState(search);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync controlled search input when URL changes via Navbar search/links
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateFilters = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });
      if (!('page' in updates)) {
        params.delete('page');
      }
      const queryStr = params.toString();
      router.replace(queryStr ? `/products?${queryStr}` : '/products', { scroll: false });
    },
    [router, searchParams]
  );

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (subcategory) params.set('subcategory', subcategory);
      if (condition) params.set('condition', condition);
      if (city) params.set('city', city);
      if (sort) params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '12');

      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setProducts(data.products || []);
      setTotalPages(data.totalPages || 1);
      setTotalCount(data.total || 0);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      toast.error('Failed to load products. Please try again.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, subcategory, condition, city, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({ search: searchInput.trim() });
  };

  const clearFilters = () => {
    setSearchInput('');
    router.replace('/products', { scroll: false });
  };

  const hasActiveFilters = Boolean(search || category || subcategory || condition || city || sort);

  const availableSubcategories = category
    ? SUBCATEGORIES[category] || []
    : [...SUBCATEGORIES.furniture, ...SUBCATEGORIES.appliance];

  const pageTitle =
    category === 'furniture'
      ? 'Furniture Catalog'
      : category === 'appliance'
      ? 'Appliances Catalog'
      : 'Our Products';

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="section-title">{pageTitle}</h1>
          <p className="section-subtitle">
            {category === 'appliance'
              ? 'Rent top-brand refrigerators, washing machines, TVs, ACs, and kitchen appliances'
              : category === 'furniture'
              ? 'Rent beds, sofas, dining sets, ergonomic chairs, and study desks'
              : 'Browse our collection of premium rental furniture & appliances'}
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mt-6 flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="input-field pl-12"
              />
            </div>
            <select
              value={sort}
              onChange={(e) => updateFilters({ sort: e.target.value })}
              className="input-field w-auto hidden sm:block"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="btn-secondary lg:hidden"
              aria-label="Open filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24 bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Filters</h2>
              <FilterSidebar
                category={category}
                subcategory={subcategory}
                condition={condition}
                city={city}
                hasActiveFilters={hasActiveFilters}
                availableSubcategories={availableSubcategories}
                onUpdateFilters={updateFilters}
                onClearFilters={clearFilters}
              />
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {/* Results count */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-500">
                {loading
                  ? 'Loading products...'
                  : `${totalCount} product${totalCount !== 1 ? 's' : ''} found`}
              </p>
              {/* Mobile sort */}
              <select
                value={sort}
                onChange={(e) => updateFilters({ sort: e.target.value })}
                className="input-field w-auto text-sm sm:hidden"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="card h-96 animate-pulse">
                    <div className="aspect-[4/3] bg-gray-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-3 w-20 bg-gray-200 rounded" />
                      <div className="h-5 w-3/4 bg-gray-200 rounded" />
                      <div className="h-6 w-28 bg-gray-200 rounded" />
                      <div className="h-9 w-full bg-gray-200 rounded-xl mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 px-4">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-500 mb-6">
                  Try adjusting your search or filters to find what you&apos;re looking for.
                </p>
                <button type="button" onClick={clearFilters} className="btn-primary">
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <button
                      type="button"
                      onClick={() => updateFilters({ page: String(Math.max(1, page - 1)) })}
                      disabled={page === 1}
                      className="btn-ghost disabled:opacity-50"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                      .map((p, idx, arr) => (
                        <span key={p}>
                          {idx > 0 && arr[idx - 1] !== p - 1 && (
                            <span className="px-2 text-gray-400">...</span>
                          )}
                          <button
                            type="button"
                            onClick={() => updateFilters({ page: String(p) })}
                            className={cn(
                              'w-10 h-10 rounded-xl text-sm font-medium transition-colors',
                              page === p
                                ? 'bg-primary-600 text-white'
                                : 'text-gray-600 hover:bg-gray-100'
                            )}
                          >
                            {p}
                          </button>
                        </span>
                      ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateFilters({ page: String(Math.min(totalPages, page + 1)) })
                      }
                      disabled={page === totalPages}
                      className="btn-ghost disabled:opacity-50"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-white shadow-xl p-6 overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-ghost p-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterSidebar
              category={category}
              subcategory={subcategory}
              condition={condition}
              city={city}
              hasActiveFilters={hasActiveFilters}
              availableSubcategories={availableSubcategories}
              onUpdateFilters={(updates) => {
                updateFilters(updates);
                setMobileFiltersOpen(false);
              }}
              onClearFilters={() => {
                clearFilters();
                setMobileFiltersOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
