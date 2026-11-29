import Link from 'next/link';
import { HelpCircle, ArrowRight } from 'lucide-react';

const faqs = [
  {
    q: 'How do 3, 6, and 12-month tenure discounts work?',
    a: '3-month rentals carry the standard monthly rate, 6-month plans automatically receive a 10% monthly discount, and 12-month plans receive a 20% monthly discount across both product previews and checkout.',
  },
  {
    q: 'Is the security deposit refundable?',
    a: 'Yes. The security deposit is 100% refundable upon safe pickup and return completion at the end of your rental tenure.',
  },
  {
    q: 'Can I extend my active rental plan later?',
    a: 'Yes. From Dashboard → Orders → Order Detail, any active subscription can be extended by +3, +6, or +12 months with an immediate end-date update and logged audit history.',
  },
  {
    q: 'What happens if an appliance needs repair or servicing?',
    a: 'All repairs and maintenance are included free of charge during active leases. Simply submit a maintenance ticket inside your Customer Dashboard linked to that order item.',
  },
  {
    q: 'Which cities does RentEase currently serve?',
    a: 'We maintain active city inventories across Bangalore, Mumbai, Delhi, Hyderabad, Pune, and Chennai.',
  },
];

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 mb-3">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Frequently Asked Questions</h1>
          <p className="text-gray-600 text-sm">Everything you need to know about renting furniture and appliances on RentEase.</p>
        </div>

        <div className="space-y-4 mb-10">
          {faqs.map((item) => (
            <div key={item.q} className="card p-6">
              <h2 className="font-bold text-gray-900 mb-2">{item.q}</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link href="/contact" className="btn-secondary gap-2">
            Still have questions? Contact Support <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
