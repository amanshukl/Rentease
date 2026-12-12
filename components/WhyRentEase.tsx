import {
  CreditCard,
  Wrench,
  CalendarRange,
  RotateCcw,
  Truck,
  ArrowUpCircle,
  LucideIcon,
} from 'lucide-react';

interface BenefitItem {
  icon: LucideIcon;
  title: string;
  description: string;
  accentBg: string;
  accentText: string;
}

const BENEFITS: BenefitItem[] = [
  {
    icon: CreditCard,
    title: 'No Upfront Cost',
    description:
      'Pay only the monthly rent and a refundable security deposit. No big purchases.',
    accentBg: 'bg-primary-50',
    accentText: 'text-primary-600',
  },
  {
    icon: Wrench,
    title: 'Free Maintenance',
    description:
      'All repairs and maintenance are covered at zero extra charge throughout your rental.',
    accentBg: 'bg-accent-50',
    accentText: 'text-accent-600',
  },
  {
    icon: CalendarRange,
    title: 'Flexible Tenure',
    description:
      'Choose from 3, 6, or 12-month plans. Extend or switch anytime with ease.',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-600',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    description:
      'Request a free pickup return online. No questions asked, no hidden charges.',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-600',
  },
  {
    icon: Truck,
    title: 'Free Relocation',
    description:
      'Moving homes or cities? We relocate your rented items for free.',
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-600',
  },
  {
    icon: ArrowUpCircle,
    title: 'Easy Upgrades',
    description:
      'Swap or upgrade to newer models anytime after 6 months.',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-600',
  },
];

export default function WhyRentEase() {
  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="section-title">
            Why Choose <span className="text-gradient">RentEase</span>
          </h2>
          <p className="section-subtitle">
            The smartest, hassle-free way to furnish your home
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="card p-6 sm:p-7 flex flex-col hover:shadow-lg transition-all duration-300 group border border-gray-100"
              >
                <div
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl ${benefit.accentBg} ${benefit.accentText} mb-5 group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {benefit.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
