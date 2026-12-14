'use client';

import { useMemo, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import ProductCard, { ProductCardProduct } from '@/components/ProductCard';
import { useLocation } from '@/context/LocationContext';

interface FeaturedProductsProps {
  initialProducts: ProductCardProduct[];
}

function matchesProductCity(product: ProductCardProduct, cityName: string): boolean {
  const target = cityName.toLowerCase();
  const aliases = target === 'bengaluru' || target === 'bangalore' ? ['bengaluru', 'bangalore'] : [target];
  if (product.serviceableCities?.some((c) => aliases.includes(c.toLowerCase()))) {
    return true;
  }
  return Boolean(product.city && aliases.includes(product.city.toLowerCase()));
}

export default function FeaturedProducts({ initialProducts }: FeaturedProductsProps) {
  const { selectedCity } = useLocation();
  const [cityProducts, setCityProducts] = useState<ProductCardProduct[] | null>(null);

  useEffect(() => {
    if (!selectedCity) {
      setCityProducts(null);
      return;
    }

    let active = true;
    const controller = new AbortController();

    async function loadCityProducts() {
      try {
        const res = await fetch(
          `/api/products?city=${encodeURIComponent(selectedCity as string)}&limit=8`,
          { signal: controller.signal }
        );
        if (res.ok && active) {
          const data = await res.json();
          setCityProducts(data.products || []);
        }
      } catch {
        // Fallback smoothly to initialProducts
      }
    }

    loadCityProducts();
    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedCity]);

  const { displayedProducts, isFallbackApplied } = useMemo(() => {
    const trendingSorted = [...initialProducts].sort(
      (a, b) => Number(Boolean(b.isTrending)) - Number(Boolean(a.isTrending))
    );

    if (!selectedCity) {
      return {
        displayedProducts: trendingSorted.slice(0, 8),
        isFallbackApplied: false,
      };
    }

    const localMatches = trendingSorted.filter((p) => matchesProductCity(p, selectedCity));

    const matched =
      cityProducts && cityProducts.length >= 4
        ? cityProducts
        : localMatches.length >= 4
        ? localMatches
        : cityProducts && cityProducts.length > localMatches.length
        ? cityProducts
        : localMatches;

    if (matched.length >= 4) {
      return {
        displayedProducts: matched.slice(0, 8),
        isFallbackApplied: false,
      };
    }

    const matchedIds = new Set(matched.map((p) => p._id));
    const remaining = trendingSorted.filter((p) => !matchedIds.has(p._id));
    return {
      displayedProducts: [...matched, ...remaining].slice(0, 8),
      isFallbackApplied: true,
    };
  }, [cityProducts, initialProducts, selectedCity]);

  const viewAllHref = selectedCity
    ? `/products?city=${encodeURIComponent(selectedCity)}`
    : '/products';

  return (
    <section className="bg-gray-50 py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-600 mb-2">
              <MapPin className="w-3.5 h-3.5" />
              Localized Catalog
            </div>
            <h2 className="section-title">
              {selectedCity ? `Trending in ${selectedCity}` : 'Trending Across India'}
            </h2>
            <p className="section-subtitle">
              {!selectedCity
                ? 'Handpicked furniture & appliances ready for fast doorstep delivery'
                : isFallbackApplied
                ? `Top rentals in ${selectedCity} & popular nationwide picks`
                : `Handpicked furniture & appliances ready for fast delivery in ${selectedCity}`}
            </p>
          </div>
          <Link
            href={viewAllHref}
            className="hidden sm:inline-flex items-center gap-2 text-primary-600 font-semibold hover:text-primary-700 transition-colors shrink-0"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayedProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link href={viewAllHref} className="btn-secondary">
            {selectedCity ? `View All in ${selectedCity}` : 'View All Products'}{' '}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </div>
    </section>
  );
}
