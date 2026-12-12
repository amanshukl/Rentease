import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Sparkles, Layers } from 'lucide-react';

interface HeroHotspot {
  id: string;
  label: string;
  price: string;
  href: string;
  positionClass: string;
}

const TRUST_BADGES = [
  'Free Delivery & Setup',
  'Free Maintenance',
  'Flexible Plans',
  'Easy Returns',
] as const;

const HOTSPOTS: HeroHotspot[] = [
  {
    id: 'sofa',
    label: '3-Seater Sofa',
    price: '₹799/mo',
    href: '/products?category=furniture&subcategory=Sofa',
    positionClass: 'bottom-6 left-4 sm:bottom-8 sm:left-6',
  },
  {
    id: 'tv',
    label: 'Smart TV',
    price: '₹699/mo',
    href: '/products?category=appliance&subcategory=TV',
    positionClass: 'top-6 right-4 sm:top-8 sm:right-6',
  },
  {
    id: 'table',
    label: 'Center Table',
    price: '₹399/mo',
    href: '/products?category=furniture&subcategory=Table',
    positionClass: 'bottom-24 right-4 sm:bottom-28 sm:right-6',
  },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-50/70 via-white to-accent-50/50 border-b border-gray-100">
      {/* Subtle decorative background accents */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary-100/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-accent-100/50 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column (60% -> 7/12 cols) */}
          <div className="lg:col-span-7">
            {/* Promotional Offer Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent-50 border border-accent-200 text-accent-800 text-xs sm:text-sm font-semibold mb-6 shadow-sm">
              <Sparkles className="w-4 h-4 text-accent-600 shrink-0" />
              <span>🎉 Get 15% OFF on 12-month plans – Use Code: SMART15</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-gray-900 leading-[1.12] tracking-tight">
              Rent Premium{' '}
              <span className="text-gradient">Furniture &amp; Appliances</span>{' '}
              the Smart Way
            </h1>

            {/* Subheadline */}
            <p className="mt-5 text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl">
              Why buy when you can rent? Get top-brand furniture and home appliances delivered to
              your doorstep at a fraction of the cost. Plans start from just 3 months.
            </p>

            {/* Trust Badges */}
            <div className="mt-6 grid grid-cols-2 sm:flex sm:flex-wrap gap-3 sm:gap-5 text-sm text-gray-700">
              {TRUST_BADGES.map((perk) => (
                <span key={perk} className="inline-flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-accent-600 shrink-0" />
                  {perk}
                </span>
              ))}
            </div>

            {/* CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
              <Link
                href="/products"
                className="btn-primary text-base px-7 py-3.5 gap-2"
              >
                Explore Catalog
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/packages"
                className="btn-secondary text-base px-7 py-3.5 gap-2"
              >
                <Layers className="w-5 h-5" />
                View Room Packages
              </Link>
            </div>
          </div>

          {/* Right Column (40% -> 5/12 cols) */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] lg:aspect-[5/6] rounded-3xl overflow-hidden shadow-2xl border border-white/80 bg-gray-100">
              <Image
                src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200&q=85"
                alt="Bright modern furnished living room with sofa and decor"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 42vw"
              />

              {/* Floating Glassmorphism Price-Tag Hotspots */}
              {HOTSPOTS.map((spot) => (
                <Link
                  key={spot.id}
                  href={spot.href}
                  className={`absolute ${spot.positionClass} group flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/85 backdrop-blur-md border border-white shadow-lg hover:bg-white hover:scale-105 transition-all duration-200`}
                >
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary-600" />
                  </span>
                  <span className="text-xs font-semibold text-gray-900 whitespace-nowrap">
                    {spot.label}{' '}
                    <span className="text-gray-400 font-normal">•</span>{' '}
                    <span className="text-primary-600 font-bold">{spot.price}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
