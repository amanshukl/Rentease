import Image from 'next/image';
import { Star, CheckCircle2 } from 'lucide-react';
import { TESTIMONIALS } from '@/lib/mockData';

const DEFAULT_RENTED_ITEMS: Record<number, string> = {
  1: 'Rented: 1BHK Living & Bedroom Combo',
  2: 'Rented: Study Desk + Ergonomic Chair',
  3: 'Rented: Fridge + Washing Machine',
};

export default function Testimonials() {
  return (
    <section className="bg-gradient-to-br from-primary-50 to-white py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="section-title">What Our Customers Say</h2>
          <p className="section-subtitle">Real stories from happy renters</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => {
            const rentedTag =
              (t as { rentedItem?: string }).rentedItem ||
              DEFAULT_RENTED_ITEMS[t.id] ||
              'Rented: Verified RentEase Plan';

            return (
              <div
                key={t.id}
                className="card p-6 flex flex-col gap-4 hover:shadow-md transition-shadow"
              >
                <div className="flex gap-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-yellow-400 fill-yellow-400"
                    />
                  ))}
                </div>

                <p className="text-gray-600 leading-relaxed italic flex-1">
                  &ldquo;{t.text}&rdquo;
                </p>

                <div className="pt-4 border-t border-gray-100 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0">
                      <Image
                        src={t.avatar}
                        alt={t.name}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">
                        {t.name}
                      </p>
                      <p className="text-xs text-gray-400">{t.role}</p>
                    </div>
                  </div>

                  {/* Verified Rented Item Tag */}
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-50 border border-accent-200 text-accent-800 text-xs font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent-600 shrink-0" />
                      {rentedTag}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
