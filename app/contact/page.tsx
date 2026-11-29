import Link from 'next/link';
import { Mail, Phone, MapPin, LifeBuoy, ArrowRight } from 'lucide-react';

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="badge bg-primary-50 text-primary-700 mb-3">Get In Touch</span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">
            Contact RentEase Support
          </h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            Have questions about rental tenures, doorstep delivery, or active subscriptions? Reach out directly using the channels below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <a
            href="mailto:amanshuk916@gmail.com"
            className="card p-6 hover:shadow-md transition-shadow flex flex-col items-center text-center"
          >
            <div className="p-3 bg-primary-50 rounded-xl text-primary-600 mb-3">
              <Mail className="w-6 h-6" />
            </div>
            <h2 className="font-bold text-gray-900 mb-1">Email Us</h2>
            <p className="text-sm text-primary-600 break-all">amanshuk916@gmail.com</p>
          </a>

          <a
            href="tel:+918948661130"
            className="card p-6 hover:shadow-md transition-shadow flex flex-col items-center text-center"
          >
            <div className="p-3 bg-primary-50 rounded-xl text-primary-600 mb-3">
              <Phone className="w-6 h-6" />
            </div>
            <h2 className="font-bold text-gray-900 mb-1">Call Us</h2>
            <p className="text-sm text-primary-600">+91 89486 61130</p>
          </a>

          <div className="card p-6 flex flex-col items-center text-center">
            <div className="p-3 bg-primary-50 rounded-xl text-primary-600 mb-3">
              <MapPin className="w-6 h-6" />
            </div>
            <h2 className="font-bold text-gray-900 mb-1">Headquarters</h2>
            <p className="text-sm text-gray-600">123 Rental Avenue, Bengaluru, Karnataka 560001</p>
          </div>
        </div>

        <div className="card p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-accent-50 text-accent-600 rounded-xl shrink-0">
              <LifeBuoy className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Already Renting with RentEase?</h2>
              <p className="text-sm text-gray-600 mt-1">
                Raise a maintenance, pickup return, or account inquiry ticket directly linked to your active order.
              </p>
            </div>
          </div>
          <Link href="/dashboard/tickets" className="btn-primary shrink-0">
            Open Support Portal <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </div>
    </main>
  );
}
