'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';

interface CategoryItem {
  name: string;
  href: string;
  image: string;
  color: string;
  subtitle?: string;
}

const PRIMARY_CATEGORIES: CategoryItem[] = [
  {
    name: 'Beds',
    subtitle: 'King, Queen & Single',
    href: '/products?category=furniture&subcategory=Bed',
    image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&q=80',
    color: 'from-blue-600/80 to-blue-900/80',
  },
  {
    name: 'Sofas',
    subtitle: '3-Seaters & Loungers',
    href: '/products?category=furniture&subcategory=Sofa',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80',
    color: 'from-purple-600/80 to-purple-900/80',
  },
  {
    name: 'Dining Sets',
    subtitle: 'Tables & Chair Sets',
    href: '/products?category=furniture&subcategory=Table',
    image: 'https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=600&q=80',
    color: 'from-amber-600/80 to-amber-900/80',
  },
  {
    name: 'Study & WFH',
    subtitle: 'Desks & Workstations',
    href: '/products?category=furniture&subcategory=Desk',
    image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80',
    color: 'from-green-600/80 to-green-900/80',
  },
  {
    name: 'Refrigerators',
    subtitle: 'Single & Frost-Free',
    href: '/products?category=appliance&subcategory=Refrigerator',
    image: '/images/products/double-door-fridge.jpg',
    color: 'from-cyan-600/80 to-cyan-900/80',
  },
  {
    name: 'Washing Machines',
    subtitle: 'Front & Top Load',
    href: '/products?category=appliance&subcategory=Washing+Machine',
    image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=600&q=80',
    color: 'from-indigo-600/80 to-indigo-900/80',
  },
  {
    name: 'TVs',
    subtitle: 'Full HD & Smart TVs',
    href: '/products?category=appliance&subcategory=TV',
    image: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&q=80',
    color: 'from-rose-600/80 to-rose-900/80',
  },
  {
    name: 'ACs',
    subtitle: 'Split & Inverter ACs',
    href: '/products?category=appliance&subcategory=AC',
    image: '/images/products/split-ac.jpg',
    color: 'from-teal-600/80 to-teal-900/80',
  },
];

const SECONDARY_CATEGORIES: CategoryItem[] = [
  {
    name: 'Wardrobes',
    subtitle: '2 & 3-Door Almirahs',
    href: '/products?category=furniture&subcategory=Wardrobe',
    image: '/images/products/wardrobe.jpg',
    color: 'from-slate-600/80 to-slate-900/80',
  },
  {
    name: 'Office Chairs',
    subtitle: 'Ergonomic Mesh Seating',
    href: '/products?category=furniture&subcategory=Chair',
    image: '/images/products/ergonomic-office-chair.jpg',
    color: 'from-emerald-600/80 to-emerald-900/80',
  },
  {
    name: 'Bookshelves',
    subtitle: 'Multi-Tier Storage',
    href: '/products?category=furniture&subcategory=Bookshelf',
    image: '/images/products/bookshelf.jpg',
    color: 'from-orange-600/80 to-orange-900/80',
  },
  {
    name: 'Microwaves',
    subtitle: 'Convection & Grill',
    href: '/products?category=appliance&subcategory=Microwave',
    image: '/images/products/convection-microwave.jpg',
    color: 'from-red-600/80 to-red-900/80',
  },
  {
    name: 'Water Purifiers',
    subtitle: 'RO + UV + UF Systems',
    href: '/products?category=appliance&subcategory=Water+Purifier',
    image: '/images/products/water-purifier.jpg',
    color: 'from-sky-600/80 to-sky-900/80',
  },
  {
    name: 'Geysers',
    subtitle: 'Instant Water Heaters',
    href: '/products?category=appliance&subcategory=Geyser',
    image: '/images/products/geyser.jpg',
    color: 'from-violet-600/80 to-violet-900/80',
  },
];

export default function CategoryGrid() {
  const [expanded, setExpanded] = useState(false);

  const visibleCategories = expanded
    ? [...PRIMARY_CATEGORIES, ...SECONDARY_CATEGORIES]
    : PRIMARY_CATEGORIES;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
      <div className="text-center mb-12">
        <h2 className="section-title">Popular Categories</h2>
        <p className="section-subtitle">Find exactly what you need for your space</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
        {visibleCategories.map((cat) => (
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
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
            <div
              className={`absolute inset-0 bg-gradient-to-t ${cat.color} opacity-80 group-hover:opacity-90 transition-opacity`}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-3 text-center">
              <span className="font-bold text-white text-sm md:text-lg leading-tight drop-shadow-lg">
                {cat.name}
              </span>
              {cat.subtitle && (
                <span className="text-[11px] md:text-xs text-white/85 font-medium">
                  {cat.subtitle}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* View More Categories Toggle */}
      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-primary-700 bg-primary-50 hover:bg-primary-100 border border-primary-200 transition-colors"
        >
          {expanded ? (
            <>
              Show Fewer Categories
              <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              View More Categories ({SECONDARY_CATEGORIES.length} more)
              <ChevronDown className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Value Packages Highlight Banner */}
      <Link
        href="/packages"
        className="mt-8 group relative flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border-2 border-accent-400 ring-2 ring-accent-500/20 p-6 sm:px-8"
      >
        <Image
          src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1200&q=80"
          alt="Value Packages - 1BHK Starter, 2BHK Comfort, WFH Pro Setup"
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-primary-900/80 to-accent-900/70" />

        <div className="relative z-10 text-center sm:text-left">
          <span className="inline-flex items-center gap-1 badge bg-accent-500 text-white shadow-sm mb-2">
            <Sparkles className="w-3 h-3" />
            Save up to 20%
          </span>
          <h3 className="font-extrabold text-white text-xl md:text-2xl leading-tight">
            Curated Room Value Packages
          </h3>
          <p className="text-xs sm:text-sm text-white/85 mt-1">
            1BHK Starter · 2BHK Comfort · WFH Pro Setup — bundled for instant move-in
          </p>
        </div>

        <span className="relative z-10 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-primary-700 font-semibold text-sm shadow-sm group-hover:bg-primary-50 transition-colors shrink-0">
          Explore Bundles
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </span>
      </Link>
    </section>
  );
}
