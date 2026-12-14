import Image from 'next/image';
import Link from 'next/link';
import {
  Search,
  CreditCard,
  Truck,
  CalendarRange,
  Users,
  MapPin,
  Package,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import HeroSection from '@/components/HeroSection';
import CategoryGrid from '@/components/CategoryGrid';
import FeaturedProducts from '@/components/FeaturedProducts';
import WhyRentEase from '@/components/WhyRentEase';
import RentVsBuy from '@/components/RentVsBuy';
import Testimonials from '@/components/Testimonials';
import { ProductCardProduct } from '@/components/ProductCard';
import { MOCK_PRODUCTS } from '@/lib/mockData';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';

export const dynamic = 'force-dynamic';

const STEPS = [
  {
    icon: Search,
    title: 'Browse',
    description: 'Explore 500+ furniture & appliances across all categories',
  },
  {
    icon: CalendarRange,
    title: 'Select Tenure',
    description: 'Choose 3, 6, or 12-month rental plans with flexible pricing',
  },
  {
    icon: CreditCard,
    title: 'Checkout',
    description: 'Pay first month rent + a fully refundable security deposit',
  },
  {
    icon: Truck,
    title: 'Doorstep Delivery',
    description: 'Free delivery & professional setup right at your doorstep',
  },
];

const STATS = [
  { icon: Package, value: '500+', label: 'Products Available' },
  { icon: Users, value: '10K+', label: 'Happy Customers' },
  { icon: MapPin, value: '100+', label: 'Cities Covered' },
  { icon: ShieldCheck, value: '4.9★', label: 'Average Rating' },
];

async function getFeaturedProducts(): Promise<ProductCardProduct[]> {
  try {
    await dbConnect();
    const products = await Product.find({ isActive: true })
      .sort({ isTrending: -1, createdAt: -1 })
      .limit(24)
      .lean();
    if (products.length) return JSON.parse(JSON.stringify(products));
  } catch {
    // Fall through to mock fallback when DB is offline
  }
  return MOCK_PRODUCTS;
}

export default async function HomePage() {
  const products = await getFeaturedProducts();

  return (
    <main className="min-h-screen">
      {/* ── Conversion-Focused Split Hero ───────────────────────────────────── */}
      <HeroSection />

      {/* ── Stats Bar ───────────────────────────────────────────────────────── */}
      <section className="bg-primary-900 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex items-center gap-3">
                <div className="p-2 bg-white/10 rounded-lg">
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-white">{stat.value}</div>
                  <div className="text-xs text-primary-300">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Popular Categories + Value Packages ─────────────────────────────── */}
      <CategoryGrid />

      {/* ── How It Works ────────────────────────────────────────────────────── */}
      <section id="how-it-works" className="bg-white py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Start renting in 4 simple steps</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step, i) => (
              <div key={step.title} className="relative text-center group">
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary-200 to-transparent" />
                )}
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary-50 text-primary-600 mb-4 group-hover:bg-primary-100 transition-colors shadow-sm">
                  <step.icon className="w-8 h-8" />
                </div>
                <div className="text-xs font-bold text-primary-600 mb-2 tracking-widest">
                  STEP {i + 1}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500 max-w-[200px] mx-auto">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── City-Filtered Trending Products ─────────────────────────────────── */}
      <FeaturedProducts initialProducts={products} />

      {/* ── Why Choose RentEase (6-Card Perks) ──────────────────────────────── */}
      <WhyRentEase />

      {/* ── Interactive Rent vs. Buy Savings Comparison ─────────────────────── */}
      <RentVsBuy />

      {/* ── Verified Customer Testimonials ──────────────────────────────────── */}
      <Testimonials />

      {/* ── CTA Banner ──────────────────────────────────────────────────────── */}
      <section className="relative py-20 overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1600&q=80"
          alt="Beautifully furnished room"
          fill
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-primary-900/80" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-6 leading-tight">
            Ready to Furnish Your Space?
          </h2>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10">
            Join thousands of happy customers who rent smart. Start browsing our collection today
            and get free delivery at your doorstep.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/products"
              className="btn-primary bg-white text-primary-700 hover:bg-gray-100 text-base px-10 py-4"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link
              href="/auth/signup"
              className="inline-flex items-center justify-center px-10 py-4 text-base font-semibold text-white border border-white/30 rounded-xl hover:bg-white/10 transition-all duration-200"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
