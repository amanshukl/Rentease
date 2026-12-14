'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  X,
  Check,
  ShoppingCart,
  Truck,
  Shield,
  Minus,
  Plus,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatCurrency, calculateRentalPrice, cn } from '@/lib/utils';
import type { ProductCardProduct } from '@/components/ProductCard';

const FALLBACK_IMG = '/images/placeholder.svg';

const TENURE_OPTIONS = [
  { months: 3, label: '3 Months', discount: 'Standard' },
  { months: 6, label: '6 Months', discount: '10% off' },
  { months: 12, label: '12 Months', discount: '20% off' },
];

const CONDITION_LABELS: Record<string, string> = {
  new: 'Brand New',
  'like-new': 'Like New',
  good: 'Good',
};

interface ProductQuickViewModalProps {
  product: ProductCardProduct;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductQuickViewModal({
  product,
  isOpen,
  onClose,
}: ProductQuickViewModalProps) {
  const { addItem } = useCart();
  const [details, setDetails] = useState<ProductCardProduct>(product);
  const [loadingSpecs, setLoadingSpecs] = useState(false);
  const [selectedTenure, setSelectedTenure] = useState<number>(12);
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [imgSrc, setImgSrc] = useState<string>(product.images?.[0] || FALLBACK_IMG);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setDetails(product);
    setSelectedImage(0);
    setImgSrc(product.images?.[0] || FALLBACK_IMG);
    setQuantity(1);
    setAdded(false);
  }, [product]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    if (details.description && details.features) return;

    let active = true;
    setLoadingSpecs(true);
    fetch(`/api/products/${product._id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.product) {
          setDetails(data.product);
        }
      })
      .catch(() => {
        // Keep available summary details
      })
      .finally(() => {
        if (active) setLoadingSpecs(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, product._id, details.description, details.features]);

  if (!isOpen) return null;

  const monthlyRent = calculateRentalPrice(details.monthlyRent, selectedTenure);
  const inStock = details.availableStock > 0;
  const images = details.images?.length ? details.images : [FALLBACK_IMG];

  const handleAddToCart = () => {
    if (!inStock) return;
    addItem({
      productId: details._id,
      name: details.name,
      image: images[0] || FALLBACK_IMG,
      monthlyRent: details.monthlyRent,
      securityDeposit: details.securityDeposit,
      tenure: selectedTenure,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-gray-950/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden max-h-[90vh] flex flex-col animate-slide-up">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 text-gray-500 hover:text-gray-900 hover:bg-gray-100 shadow-sm transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="overflow-y-auto grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product Visuals */}
          <div className="bg-gray-50 p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-white border border-gray-100 mb-3">
                <Image
                  src={imgSrc}
                  alt={details.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 400px"
                  onError={() => setImgSrc(FALLBACK_IMG)}
                />
                {!inStock && (
                  <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                    <span className="badge bg-white text-gray-900 text-sm px-4 py-1.5">
                      Out of Stock
                    </span>
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((src, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedImage(idx);
                        setImgSrc(src || FALLBACK_IMG);
                      }}
                      className={cn(
                        'relative w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-colors',
                        selectedImage === idx
                          ? 'border-primary-600'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <Image
                        src={src || FALLBACK_IMG}
                        alt={`${details.name} ${idx + 1}`}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Delivery & Trust Highlights */}
            <div className="mt-4 pt-4 border-t border-gray-200/80 grid grid-cols-2 gap-2 text-xs text-gray-600">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-accent-600 shrink-0" />
                <span>{details.deliveryTime || 'Free 48-hr delivery'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-accent-600 shrink-0" />
                <span>Quality checked</span>
              </div>
            </div>
          </div>

          {/* Right: Specs, Tenure Pricing, Instant Add */}
          <div className="p-5 sm:p-6 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 mb-2 pr-8">
              <span className="badge bg-primary-50 text-primary-700 uppercase text-[10px]">
                {details.subcategory}
              </span>
              <span className="badge bg-gray-100 text-gray-700 text-[10px]">
                {CONDITION_LABELS[details.condition] || details.condition}
              </span>
              {details.brand && (
                <span className="text-xs text-gray-500">by {details.brand}</span>
              )}
            </div>

            <h2
              id="quick-view-title"
              className="text-xl font-bold text-gray-900 leading-snug mb-2"
            >
              {details.name}
            </h2>

            {loadingSpecs ? (
              <div className="flex items-center gap-2 text-xs text-gray-400 my-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Loading specifications...
              </div>
            ) : (
              <>
                {details.description && (
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-3 mb-3">
                    {details.description}
                  </p>
                )}

                {details.dimensions && (
                  <p className="text-xs text-gray-500 mb-3">
                    <span className="font-semibold text-gray-700">Dimensions:</span>{' '}
                    {details.dimensions}
                  </p>
                )}

                {details.features && details.features.length > 0 && (
                  <ul className="space-y-1 mb-4">
                    {details.features.slice(0, 4).map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 text-xs text-gray-600">
                        <Check className="w-3.5 h-3.5 text-accent-600 mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}

            {/* Rental Tenure Selector */}
            <div className="mt-auto">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
                Select Rental Tenure
              </p>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {TENURE_OPTIONS.map((opt) => {
                  const price = calculateRentalPrice(details.monthlyRent, opt.months);
                  const active = selectedTenure === opt.months;
                  return (
                    <button
                      key={opt.months}
                      type="button"
                      onClick={() => setSelectedTenure(opt.months)}
                      className={cn(
                        'relative p-2.5 rounded-xl border-2 text-center transition-all',
                        active
                          ? 'border-primary-600 bg-primary-50/70'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      {opt.months > 3 && (
                        <span className="block text-[10px] font-bold text-accent-700">
                          {opt.discount}
                        </span>
                      )}
                      <span className="block text-xs font-medium text-gray-800">
                        {opt.label}
                      </span>
                      <span className="block text-sm font-bold text-primary-600 mt-0.5">
                        {formatCurrency(price)}/mo
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Price Summary + Quantity */}
              <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3 mb-4">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl font-extrabold text-gray-900">
                      {formatCurrency(monthlyRent * quantity)}
                    </span>
                    <span className="text-xs text-gray-500">/month</span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Refundable deposit: {formatCurrency(details.securityDeposit * quantity)}
                  </p>
                </div>

                <div className="inline-flex items-center border border-gray-200 bg-white rounded-xl overflow-hidden">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 hover:bg-gray-50 text-gray-600"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-sm font-semibold text-gray-900">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, details.availableStock), q + 1))
                    }
                    className="p-2 hover:bg-gray-50 text-gray-600"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  className={cn(
                    'flex-1 btn-primary !py-3 gap-2',
                    added && '!bg-accent-600'
                  )}
                >
                  {added ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      {inStock ? 'Add to Cart' : 'Out of Stock'}
                    </>
                  )}
                </button>
                <Link
                  href={`/products/${details._id}`}
                  onClick={onClose}
                  className="btn-secondary !py-3 !px-3.5 gap-1.5 text-xs shrink-0"
                >
                  Full Specs
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
