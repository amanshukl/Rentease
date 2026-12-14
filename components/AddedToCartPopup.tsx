'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { CheckCircle2, X, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { calculateRentalPrice, formatCurrency } from '@/lib/utils';

const FALLBACK_IMG = '/images/placeholder.svg';
const AUTO_DISMISS_MS = 6000;

export default function AddedToCartPopup() {
  const router = useRouter();
  const { lastAddedItem, clearLastAddedItem } = useCart();
  const [imgSrc, setImgSrc] = useState<string>(FALLBACK_IMG);

  useEffect(() => {
    if (!lastAddedItem) return;
    setImgSrc(lastAddedItem.image || FALLBACK_IMG);

    const timer = setTimeout(() => {
      clearLastAddedItem();
    }, AUTO_DISMISS_MS);

    return () => clearTimeout(timer);
  }, [lastAddedItem, clearLastAddedItem]);

  if (!lastAddedItem) return null;

  const discountedMonthlyRent = calculateRentalPrice(
    lastAddedItem.monthlyRent,
    lastAddedItem.tenure
  );

  const handleGoToCart = () => {
    clearLastAddedItem();
    router.push('/cart');
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-[70] mx-auto sm:mx-0 max-w-md sm:w-[390px] animate-slide-up"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5 border-b border-gray-100 bg-accent-50/50">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-accent-100 text-accent-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </span>
            <span className="text-sm font-bold text-gray-900">Added to Cart</span>
          </div>
          <button
            type="button"
            onClick={clearLastAddedItem}
            aria-label="Close added to cart popup"
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Added Product Details */}
        <div className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-100 border border-gray-100 shrink-0">
              <Image
                src={imgSrc}
                alt={lastAddedItem.name}
                fill
                className="object-cover"
                sizes="64px"
                onError={() => setImgSrc(FALLBACK_IMG)}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                {lastAddedItem.name}
              </p>
              <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                <span className="px-2 py-0.5 rounded-md bg-primary-50 text-primary-700 font-medium">
                  {lastAddedItem.tenure} Months
                </span>
                {lastAddedItem.quantity > 1 && (
                  <span className="font-medium text-gray-600">
                    Qty: {lastAddedItem.quantity}
                  </span>
                )}
              </div>
              <p className="text-sm font-bold text-primary-600 mt-1">
                {formatCurrency(discountedMonthlyRent)}
                <span className="text-xs font-medium text-gray-500">/mo</span>
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleGoToCart}
              className="flex-1 btn-primary !py-2.5 !px-4 text-xs sm:text-sm gap-1.5"
            >
              Go to Cart
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={clearLastAddedItem}
              className="btn-secondary !py-2.5 !px-3.5 text-xs sm:text-sm whitespace-nowrap"
            >
              Continue Browsing
            </button>
          </div>
        </div>

        {/* Subtle Auto-Dismiss Progress Bar (resets on every new addedAt) */}
        <div className="h-1 w-full bg-gray-100 overflow-hidden">
          <div
            key={lastAddedItem.addedAt}
            className="h-full w-full bg-gradient-to-r from-primary-600 to-accent-500 animate-shrink-x"
          />
        </div>
      </div>
    </div>
  );
}
