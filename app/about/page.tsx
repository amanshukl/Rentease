import Link from 'next/link';
import { ShieldCheck, Truck, RefreshCw, Sparkles, ArrowRight } from 'lucide-react';

const pillars = [
  {
    icon: Sparkles,
    title: 'Curated Quality Furniture & Appliances',
    description:
      'Every piece of furniture and home appliance goes through a multi-point quality check and sanitization workflow before doorstep delivery.',
  },
  {
    icon: Truck,
    title: '6 Major Metro Cities',
    description:
      'Operating regional fulfillment hubs in Bangalore, Mumbai, Delhi, Hyderabad, Pune, and Chennai with free delivery and installation.',
  },
  {
    icon: RefreshCw,
    title: 'Flexible 3, 6 & 12-Month Plans',
    description:
      'Rent only for as long as you need with automatic progressive discounts (10% off on 6-month plans, 20% off on 12-month plans) and one-click extensions.',
  },
  {
    icon: ShieldCheck,
    title: 'Free Maintenance & Transparent Deposits',
    description:
      'Zero hidden charges, refundable security deposits, and priority maintenance support right from your renter dashboard.',
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="badge bg-primary-50 text-primary-700 mb-3">About RentEase</span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
            Furnish Your Home Smarter, Without Heavy Ownership Costs
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
            RentEase helps students, relocating professionals, and modern urban households furnish apartments in minutes through affordable monthly subscriptions across top Indian cities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {pillars.map((item) => (
            <div key={item.title} className="card p-6 flex items-start gap-4">
              <div className="p-3 bg-primary-50 rounded-xl text-primary-600 shrink-0">
                <item.icon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 mb-1.5">{item.title}</h2>
                <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="card p-8 bg-primary-900 text-white text-center">
          <h2 className="text-2xl font-bold mb-3">Ready to Explore Our Catalog?</h2>
          <p className="text-primary-200 max-w-xl mx-auto mb-6 text-sm">
            Discover beds, sofas, desks, refrigerators, washing machines, smart TVs, and split air conditioners tailored to your city.
          </p>
          <Link href="/products" className="btn-primary bg-white text-primary-700 hover:bg-gray-100">
            Browse Products <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </div>
    </main>
  );
}
