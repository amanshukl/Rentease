'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Truck, Plus, Check, Eye } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatCurrency, calculateRentalPrice, cn } from '@/lib/utils';
import ProductQuickViewModal from '@/components/ProductQuickViewModal';

const FALLBACK_IMG = '/images/placeholder.svg';

export interface ProductCardProduct {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  category: string;
  subcategory: string;
  monthlyRent: number;
  securityDeposit: number;
  images: string[];
  features?: string[];
  dimensions?: string;
  brand?: string;
  city?: string;
  serviceableCities?: string[];
  isTrending?: boolean;
  deliveryTime?: string;
  condition: 'new' | 'like-new' | 'good';
  availableStock: number;
}

interface ProductCardProps {
  product: ProductCardProduct;
}

const conditionLabels: Record<string, string> = {
  new: 'Brand New',
  'like-new': 'Like New',
  good: 'Good',
};

const conditionColors: Record<string, string> = {
  new: 'bg-green-100 text-green-800',
  'like-new': 'bg-blue-100 text-blue-800',
  good: 'bg-yellow-100 text-yellow-800',
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [imgSrc, setImgSrc] = useState(product.images?.[0] || FALLBACK_IMG);
  const [added, setAdded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const twelveMonthPrice = calculateRentalPrice(product.monthlyRent, 12);
  const hasDiscount = twelveMonthPrice < product.monthlyRent;
  const inStock = product.availableStock > 0;
  const deliveryLabel = product.deliveryTime || 'Free delivery in 48 hrs';

  const handleQuickAdd = () => {
    if (!inStock) return;
    addItem({
      productId: product._id,
      name: product.name,
      image: product.images?.[0] || FALLBACK_IMG,
      monthlyRent: product.monthlyRent,
      securityDeposit: product.securityDeposit,
      tenure: 12,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="card h-full flex flex-col group">
      {/* Clickable Image */}
      <Link
        href={`/products/${product._id}`}
        className="relative aspect-[4/3] bg-gray-100 overflow-hidden block"
      >
        <Image
          src={imgSrc}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          onError={() => setImgSrc(FALLBACK_IMG)}
        />
        {product.availableStock <= 3 && product.availableStock > 0 && (
          <span className="absolute top-3 left-3 badge bg-red-100 text-red-700">
            Only {product.availableStock} left
          </span>
        )}
        {!inStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="badge bg-white text-gray-900 text-sm">Out of Stock</span>
          </div>
        )}
        <span
          className={cn(
            'absolute top-3 right-3 badge',
            conditionColors[product.condition] || 'bg-gray-100 text-gray-800'
          )}
        >
          {conditionLabels[product.condition] || product.condition}
        </span>
      </Link>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-primary-600 uppercase tracking-wider">
            {product.subcategory}
          </span>
          {product.brand && (
            <>
              <span className="text-gray-300">•</span>
              <span className="text-xs text-gray-500 truncate">{product.brand}</span>
            </>
          )}
        </div>

        <Link href={`/products/${product._id}`} className="block mb-2.5">
          <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>

        {/* Delivery Speed Badge */}
        <div className="mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accent-50 text-accent-700 text-[11px] font-semibold">
            <Truck className="w-3.5 h-3.5 shrink-0" />
            {deliveryLabel}
          </span>
        </div>

        {/* Pricing */}
        <div className="mt-auto">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-accent-700 uppercase tracking-wide block">
                Starts at
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-gray-900">
                  {formatCurrency(twelveMonthPrice)}
                </span>
                <span className="text-xs text-gray-500">/mo</span>
                {hasDiscount && (
                  <span className="text-xs text-gray-400 line-through">
                    {formatCurrency(product.monthlyRent)}
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-gray-400 block">Standard</span>
              <span className="text-xs font-semibold text-gray-600">
                {formatCurrency(product.monthlyRent)}/mo
              </span>
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-1.5">
            Refundable Deposit: {formatCurrency(product.securityDeposit)}
          </p>

          {/* Footer Actions */}
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!inStock}
              className={cn(
                'flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200',
                !inStock
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : added
                  ? 'bg-accent-600 text-white'
                  : 'bg-primary-600 text-white hover:bg-primary-700 shadow-sm'
              )}
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Added
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  Add to Cart
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              Quick View
            </button>
          </div>
        </div>
      </div>

      <ProductQuickViewModal
        product={product}
        isOpen={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
      />
    </div>
  );
}
