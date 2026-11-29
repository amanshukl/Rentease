export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 card p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-4">Privacy Policy</h1>
        <p className="text-sm text-gray-500 mb-6">Last updated: October 2026</p>
        <div className="space-y-5 text-sm text-gray-600 leading-relaxed">
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-1">1. Information We Collect</h2>
            <p>
              RentEase collects account registration credentials (name, email, hashed password, optional phone number), delivery address details required for order dispatch, and order-linked support ticket descriptions.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-1">2. Authentication & Security</h2>
            <p>
              Passwords are salted and hashed with bcrypt (`12` rounds) before database storage, and active sessions are managed via HTTP-only NextAuth.js JWT tokens. Shopping cart items remain stored locally in browser `localStorage`.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-1">3. Contact Information</h2>
            <p>
              For privacy inquiries or data deletion requests, reach out to{' '}
              <a href="mailto:amanshuk916@gmail.com" className="text-primary-600 hover:underline">
                amanshuk916@gmail.com
              </a>{' '}
              or call +91 89486 61130.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
