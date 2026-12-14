'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Sparkles,
  CheckCircle2,
  ShoppingCart,
  Truck,
  ArrowRight,
  Loader2,
  MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '@/context/CartContext';
import { useLocation } from '@/context/LocationContext';
import { calculateRentalPrice, formatCurrency } from '@/lib/utils';
import { ProductCardProduct } from '@/components/ProductCard';

interface RoomPackage {
  id: string;
  name: string;
  tagline: string;
  badge: string;
  image: string;
  subcategories: string[];
  highlights: string[];
}

const PACKAGES: RoomPackage[] = [
  {
    id: '1bhk-starter',
    name: '1BHK Starter',
    tagline: 'Everything you need to move into a new 1BHK apartment',
    badge: 'Most Popular • Save 20%',
    image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80',
    subcategories: ['Bed', 'Sofa', 'Refrigerator'],
    highlights: [
      'King/Queen Bed with Mattress',
      '3-Seater Fabric Sofa',
      'Frost-Free Refrigerator',
      'Free delivery & installation in 48 hrs',
    ],
  },
  {
    id: '2bhk-comfort',
    name: '2BHK Comfort',
    tagline: 'Complete home & appliance bundle for families or flatmates',
    badge: 'Best Value • Save 20%',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80',
    subcategories: ['Bed', 'Sofa', 'Table', 'Washing Machine'],
    highlights: [
      'King Bed + 3-Seater Sofa',
      '4-Seater Dining Table Set',
      'Fully Automatic Washing Machine',
      'Zero-cost relocation across cities',
    ],
  },
  {
    id: 'wfh-pro-setup',
    name: 'WFH Pro Setup',
    tagline: 'Ergonomic home office crafted for deep focus & productivity',
    badge: 'Remote Favorite • Save 20%',
    image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&q=80',
    subcategories: ['Desk', 'Chair', 'Bookshelf'],
    highlights: [
      'Solid Wood Study / Work Desk',
      'Ergonomic Mesh Office Chair',
      'Storage Bookshelf Unit',
      'Upgrade or swap anytime after 6 months',
    ],
  },
];

export default function PackagesPage() {
  const { addItem } = useCart();
  const { selectedCity } = useLocation();
  const activeCity = selectedCity || 'Bengaluru';
  const [catalog, setCatalog] = useState<ProductCardProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch('/api/products?limit=50');
        if (res.ok) {
          const data = await res.json();
          setCatalog(data.products || []);
        }
      } catch {
        // Ignore network errors cleanly
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  const matchPackageProducts = (pkg: RoomPackage): ProductCardProduct[] => {
    const matched: ProductCardProduct[] = [];
    for (const sub of pkg.subcategories) {
      const candidates = catalog.filter(
        (p) =>
          p.availableStock > 0 &&
          p.subcategory.toLowerCase() === sub.toLowerCase()
      );
      const cityMatch = candidates.find(
        (p) =>
          p.serviceableCities?.some((c) => c.toLowerCase() === activeCity.toLowerCase()) ||
          p.city?.toLowerCase() === activeCity.toLowerCase()
      );
      const chosen = cityMatch || candidates[0];
      if (chosen) matched.push(chosen);
    }
    return matched;
  };

  const handleAddPackage = (pkg: RoomPackage) => {
    const items = matchPackageProducts(pkg);
    if (items.length === 0) {
      toast.error('Package items are currently unavailable. Browse catalog instead.');
      return;
    }

    for (const item of items) {
      addItem({
        productId: item._id,
        name: item.name,
        image: item.images?.[0] || '/images/placeholder.svg',
        monthlyRent: item.monthlyRent,
        securityDeposit: item.securityDeposit,
        tenure: 12,
        quantity: 1,
      });
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="badge bg-accent-100 text-accent-800 mb-3 gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            Save up to 20% on 12-Month Bundles
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
            Curated Room Value Packages
          </h1>
          <p className="text-gray-600 mt-3 flex items-center justify-center gap-1.5 text-sm sm:text-base">
            <MapPin className="w-4 h-4 text-primary-600" />
            Showing bundle availability &amp; fast 48-hour delivery for{' '}
            <strong className="text-gray-900">{activeCity}</strong>
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {PACKAGES.map((pkg) => {
              const matchedItems = matchPackageProducts(pkg);
              const total12Mo = matchedItems.reduce(
                (sum, p) => sum + calculateRentalPrice(p.monthlyRent, 12),
                0
              );
              const totalBase = matchedItems.reduce((sum, p) => sum + p.monthlyRent, 0);

              return (
                <div
                  key={pkg.id}
                  className="card flex flex-col border-2 border-gray-100 hover:border-primary-200 transition-all"
                >
                  <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden">
                    <Image
                      src={pkg.image}
                      alt={pkg.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 33vw"
                    />
                    <span className="absolute top-3 right-3 badge bg-accent-500 text-white shadow">
                      {pkg.badge}
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <h2 className="text-xl font-bold text-gray-900">{pkg.name}</h2>
                    <p className="text-sm text-gray-500 mt-1">{pkg.tagline}</p>

                    <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-700 bg-accent-50 px-3 py-1.5 rounded-lg w-fit">
                      <Truck className="w-3.5 h-3.5" />
                      Free delivery in 48 hrs
                    </div>

                    <ul className="mt-5 space-y-2.5 flex-1">
                      {pkg.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-sm text-gray-700"
                        >
                          <CheckCircle2 className="w-4 h-4 text-accent-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {matchedItems.length > 0 && (
                      <div className="mt-6 pt-4 border-t border-gray-100">
                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 block">
                          12-Month Bundle Price ({matchedItems.length} items)
                        </span>
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-2xl font-extrabold text-primary-600">
                            {formatCurrency(total12Mo)}
                          </span>
                          <span className="text-sm text-gray-500">/mo</span>
                          {totalBase > total12Mo && (
                            <span className="text-sm text-gray-400 line-through">
                              {formatCurrency(totalBase)}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddPackage(pkg)}
                        disabled={matchedItems.length === 0}
                        className="btn-primary flex-1 gap-2 text-sm"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Add Bundle to Cart
                      </button>
                      <Link
                        href={`/products?city=${encodeURIComponent(activeCity)}`}
                        className="btn-secondary !px-4 text-sm"
                        aria-label={`Browse items for ${pkg.name}`}
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
