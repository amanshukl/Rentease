export default function TermsPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 card p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-4">Terms of Service</h1>
        <p className="text-sm text-gray-500 mb-6">Last updated: October 2026</p>
        <div className="space-y-5 text-sm text-gray-600 leading-relaxed">
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-1">1. Rental Tenure & Extensions</h2>
            <p>
              All furniture and home-appliance rentals operate on 3-, 6-, or 12-month subscription plans. Customers may request active plan extensions (+3, +6, or +12 months) or scheduled returns through their RentEase Dashboard.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-1">2. Security Deposits & Asset Care</h2>
            <p>
              Security deposits are collected with the first monthly installment and are fully refundable upon return verification, excluding intentional structural damage or missing accessories.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-1">3. Free Maintenance</h2>
            <p>
              Routine servicing and functional defects arising during normal residential usage are covered under complimentary RentEase support tickets.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-1">4. Demo Platform Notice</h2>
            <p>
              RentEase checkout currently operates in academic/demonstration mode without live payment gateway billing. For inquiries contact{' '}
              <a href="mailto:amanshuk916@gmail.com" className="text-primary-600 hover:underline">
                amanshuk916@gmail.com
              </a>.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
