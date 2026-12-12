import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';

interface CategoryItem {
  name: string;
  href: string;
  image: string;
  color: string;
}

const CATEGORIES: CategoryItem[] = [
  {
    name: 'Beds',
    href: '/products?category=furniture&subcategory=Bed',
    image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&q=80',
    color: 'from-blue-600/80 to-blue-900/80',
  },
  {
    name: 'Sofas',
    href: '/products?category=furniture&subcategory=Sofa',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80',
    color: 'from-purple-600/80 to-purple-900/80',
  },
  {
    name: 'Dining Sets',
    href: '/products?category=furniture&subcategory=Table',
    image: 'https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=600&q=80',
    color: 'from-amber-600/80 to-amber-900/80',
  },
  {
    name: 'Study & WFH',
    href: '/products?category=furniture&subcategory=Desk',
    image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80',
    color: 'from-green-600/80 to-green-900/80',
  },
  {
    name: 'Refrigerators',
    href: '/products?category=appliance&subcategory=Refrigerator',
    image: '/images/products/double-door-fridge.jpg',
    color: 'from-cyan-600/80 to-cyan-900/80',
  },
  {
    name: 'Washing Machines',
    href: '/products?category=appliance&subcategory=Washing+Machine',
    image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=600&q=80',
    color: 'from-indigo-600/80 to-indigo-900/80',
  },
  {
    name: 'TVs',
    href: '/products?category=appliance&subcategory=TV',
    image: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&q=80',
    color: 'from-rose-600/80 to-rose-900/80',
  },
  {
    name: 'ACs',
    href: '/products?category=appliance&subcategory=AC',
    image: '/images/products/split-ac.jpg',
    color: 'from-teal-600/80 to-teal-900/80',
  },
];

export default function CategoryGrid() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
      <div className="text-center mb-12">
        <h2 className="section-title">Popular Categories</h2>
        <p className="section-subtitle">Find exactly what you need for your space</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-5">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.name}
            href={cat.href}
            className="group relative aspect-[4/3] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
          >
            <Image
              src={cat.image}
              alt={cat.name}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-500"
              sizes="(max-width: 640px) 50vw, 33vw"
            />
            <div
              className={`absolute inset-0 bg-gradient-to-t ${cat.color} opacity-80 group-hover:opacity-90 transition-opacity`}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3">
              <span className="font-bold text-white text-sm md:text-lg text-center leading-tight drop-shadow-lg">
                {cat.name}
              </span>
            </div>
          </Link>
        ))}

        {/* 9th Highlighted Card: Value Packages */}
        <Link
          href="/packages"
          className="col-span-2 sm:col-span-1 group relative aspect-[16/9] sm:aspect-[4/3] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border-2 border-accent-400 ring-2 ring-accent-500/20"
        >
          <Image
            src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=600&q=80"
            alt="Value Packages - 1BHK Starter, 2BHK Comfort, WFH Pro Setup"
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-primary-900/70 to-accent-900/50 group-hover:opacity-95 transition-opacity" />

          {/* Save Badge */}
          <span className="absolute top-3 right-3 badge bg-accent-500 text-white shadow-sm gap-1">
            <Sparkles className="w-3 h-3" />
            Save up to 20%
          </span>

          <div className="absolute inset-0 flex flex-col items-center justify-end text-center p-4 sm:p-5">
            <span className="font-extrabold text-white text-base md:text-lg leading-tight drop-shadow">
              Value Packages
            </span>
            <span className="text-xs text-white/85 mt-1 line-clamp-1">
              1BHK Starter · 2BHK Comfort · WFH Pro Setup
            </span>
            <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent-300 group-hover:translate-x-0.5 transition-transform">
              Explore Bundles <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
