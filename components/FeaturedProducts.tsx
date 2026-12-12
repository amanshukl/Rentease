'use client';

import { useMemo, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import ProductCard, { ProductCardProduct } from '@/components/ProductCard';
import { useCity } from '@/context/CityContext';

interface FeaturedProductsProps {
  initialProducts: ProductCardProduct[];
}

export default function FeaturedProducts({ initialProducts }: FeaturedProductsProps) {
  const { selectedCity } = useCity();
  const [cityProducts, setCityProducts] = useState<ProductCardProduct[] | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadCityProducts() {
      try {
        const res = await fetch(
          `/api/products?city=${encodeURIComponent(selectedCity)}&limit=8`,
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
    const normalizedCity = selectedCity.toLowerCase();
    const localMatches = initialProducts.filter(
      (p) => p.city && p.city.toLowerCase() === normalizedCity
    );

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

    // Fewer than 4 items matched in selectedCity: prioritize city matches, then fill from all products
    const matchedIds = new Set(matched.map((p) => p._id));
    const remaining = initialProducts.filter((p) => !matchedIds.has(p._id));
    return {
      displayedProducts: [...matched, ...remaining].slice(0, 8),
      isFallbackApplied: true,
    };
  }, [cityProducts, initialProducts, selectedCity]);

  return (
    <section className="bg-gray-50 py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-600 mb-2">
              <MapPin className="w-3.5 h-3.5" />
              Localized Catalog
            </div>
            <h2 className="section-title">Trending in {selectedCity}</h2>
            <p className="section-subtitle">
              {isFallbackApplied
                ? `Top rentals in ${selectedCity} & popular nationwide picks`
                : `Handpicked furniture & appliances ready for fast delivery in ${selectedCity}`}
            </p>
          </div>
          <Link
            href={`/products?city=${encodeURIComponent(selectedCity)}`}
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
          <Link
            href={`/products?city=${encodeURIComponent(selectedCity)}`}
            className="btn-secondary"
          >
            View All in {selectedCity} <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </div>
    </section>
  );
}
