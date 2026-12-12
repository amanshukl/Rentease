'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  Home,
  Laptop,
  Refrigerator,
  LucideIcon,
} from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils';

type BundleKey = '1bhk' | 'wfh' | 'appliance';

interface CostBreakdown {
  upfront: number;
  monthly: number;
  maintenance: number;
  relocation: number;
}

interface ComparisonBundle {
  key: BundleKey;
  label: string;
  subtitle: string;
  icon: LucideIcon;
  includedItems: string;
  rent: CostBreakdown;
  buy: CostBreakdown;
}

const BUNDLES: ComparisonBundle[] = [
  {
    key: '1bhk',
    label: '1BHK Setup',
    subtitle: 'Bed, Mattress, 3-Seater Sofa, Fridge & Washing Machine',
    icon: Home,
    includedItems: '5 essential home items • Worth ₹1,15,000 retail',
    rent: {
      upfront: 6500, // Refundable deposit
      monthly: 2799,
      maintenance: 0,
      relocation: 0,
    },
    buy: {
      upfront: 25000, // Down payment + delivery/setup
      monthly: 7500, // 12-month EMI
      maintenance: 6500,
      relocation: 10000,
    },
  },
  {
    key: 'wfh',
    label: 'WFH Setup',
    subtitle: 'Study Desk, Ergonomic Chair, Bookshelf & Smart Monitor',
    icon: Laptop,
    includedItems: '4 productivity items • Worth ₹48,000 retail',
    rent: {
      upfront: 2500,
      monthly: 1099,
      maintenance: 0,
      relocation: 0,
    },
    buy: {
      upfront: 12000,
      monthly: 3200,
      maintenance: 3500,
      relocation: 5500,
    },
  },
  {
    key: 'appliance',
    label: 'Appliance Bundle',
    subtitle: '253L Refrigerator, Washing Machine, Smart TV & Split AC',
    icon: Refrigerator,
    includedItems: '4 major appliances • Worth ₹1,32,000 retail',
    rent: {
      upfront: 7000,
      monthly: 2599,
      maintenance: 0,
      relocation: 0,
    },
    buy: {
      upfront: 30000,
      monthly: 8600,
      maintenance: 8500,
      relocation: 12000,
    },
  },
];

function computeYearOneOutflow(cost: CostBreakdown): number {
  return cost.upfront + cost.monthly * 12 + cost.maintenance + cost.relocation;
}

export default function RentVsBuy() {
  const [activeKey, setActiveKey] = useState<BundleKey>('1bhk');

  const bundle = BUNDLES.find((b) => b.key === activeKey) || BUNDLES[0];
  const rentTotal = computeYearOneOutflow(bundle.rent);
  const buyTotal = computeYearOneOutflow(bundle.buy);
  const savings = Math.max(0, buyTotal - rentTotal);

  const rows = [
    {
      label: 'Upfront Cost',
      rentValue: `${formatCurrency(bundle.rent.upfront)} (Refundable)`,
      buyValue: formatCurrency(bundle.buy.upfront),
    },
    {
      label: 'Monthly Cost (× 12 mo)',
      rentValue: `${formatCurrency(bundle.rent.monthly)}/mo`,
      buyValue: `${formatCurrency(bundle.buy.monthly)}/mo EMI`,
    },
    {
      label: 'Maintenance & Repairs',
      rentValue: '₹0 (100% Covered)',
      buyValue: formatCurrency(bundle.buy.maintenance),
    },
    {
      label: 'Relocation Cost',
      rentValue: '₹0 (Free Relocation)',
      buyValue: formatCurrency(bundle.buy.relocation),
    },
  ];

  return (
    <section className="py-16 md:py-20 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="badge bg-primary-50 text-primary-700 mb-3">
            Smart Financial Choice
          </span>
          <h2 className="section-title">Rent vs. Buy Savings Calculator</h2>
          <p className="section-subtitle">
            See how much you keep in your pocket during your first year
          </p>
        </div>

        {/* Bundle Toggle */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {BUNDLES.map((b) => {
            const Icon = b.icon;
            const isActive = b.key === activeKey;
            return (
              <button
                key={b.key}
                type="button"
                onClick={() => setActiveKey(b.key)}
                className={cn(
                  'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all duration-200',
                  isActive
                    ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-primary-300 hover:text-primary-600'
                )}
              >
                <Icon className="w-4 h-4" />
                {b.label}
              </button>
            );
          })}
        </div>

        {/* Selected Bundle Info */}
        <div className="text-center mb-6">
          <p className="text-sm font-semibold text-gray-900">{bundle.subtitle}</p>
          <p className="text-xs text-gray-500 mt-0.5">{bundle.includedItems}</p>
        </div>

        {/* Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* RentEase 12-Month Plan */}
          <div className="card p-6 sm:p-8 border-2 border-accent-400 ring-2 ring-accent-500/15 relative flex flex-col">
            <span className="absolute top-4 right-4 badge bg-accent-500 text-white">
              Recommended
            </span>
            <div className="flex items-center gap-2.5 mb-6">
              <CheckCircle2 className="w-6 h-6 text-accent-600 shrink-0" />
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  RentEase 12-Month Plan
                </h3>
                <p className="text-xs text-gray-500">
                  Zero ownership lock-in · Free maintenance
                </p>
              </div>
            </div>

            <div className="space-y-4 flex-1">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between py-2.5 border-b border-gray-100 text-sm"
                >
                  <span className="text-gray-600">{row.label}</span>
                  <span className="font-semibold text-gray-900 text-right">
                    {row.rentValue}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">
                Total 1st-Year Outflow
              </span>
              <span className="text-2xl font-extrabold text-accent-700">
                {formatCurrency(rentTotal)}
              </span>
            </div>
          </div>

          {/* Buying New on EMI */}
          <div className="card p-6 sm:p-8 bg-gray-50/70 border border-gray-200 flex flex-col">
            <div className="flex items-center gap-2.5 mb-6">
              <XCircle className="w-6 h-6 text-red-500 shrink-0" />
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Buying New on EMI
                </h3>
                <p className="text-xs text-gray-500">
                  High down payment · Depreciation &amp; repair costs
                </p>
              </div>
            </div>

            <div className="space-y-4 flex-1">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between py-2.5 border-b border-gray-200/80 text-sm"
                >
                  <span className="text-gray-600">{row.label}</span>
                  <span className="font-semibold text-gray-700 text-right">
                    {row.buyValue}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">
                Total 1st-Year Outflow
              </span>
              <span className="text-2xl font-extrabold text-gray-700 line-through decoration-red-400">
                {formatCurrency(buyTotal)}
              </span>
            </div>
          </div>
        </div>

        {/* Savings Callout Banner */}
        <div className="mt-6 rounded-2xl bg-gradient-to-r from-primary-600 to-accent-600 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="p-3 rounded-2xl bg-white/15 shrink-0 hidden sm:flex">
              <Sparkles className="w-6 h-6 text-yellow-300" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-white/80">
                {bundle.label} Advantage
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold mt-0.5">
                You Save {formatCurrency(savings)} in Year 1
              </p>
            </div>
          </div>

          <Link
            href="/packages"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-primary-700 font-semibold text-sm hover:bg-gray-100 transition-colors shrink-0 shadow-sm"
          >
            Explore {bundle.label}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
