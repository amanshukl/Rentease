'use client';

import { useEffect } from 'react';
import {
  MapPin,
  Navigation,
  X,
  Loader2,
  Check,
  AlertCircle,
  Building2,
  Sparkles,
} from 'lucide-react';
import { useLocation } from '@/context/LocationContext';
import { cn } from '@/lib/utils';

export default function CitySelectorModal() {
  const {
    selectedCity,
    setSelectedCity,
    isModalOpen,
    closeModal,
    detectLocation,
    isDetecting,
    detectionError,
    cities,
  } = useLocation();

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, closeModal]);

  if (!isModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-gray-950/60 backdrop-blur-sm transition-opacity"
        onClick={closeModal}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-5 text-white flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-white/15 rounded-2xl shrink-0">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 id="city-modal-title" className="text-xl font-bold leading-tight">
                Select Your City
              </h2>
              <p className="text-sm text-primary-100 mt-1">
                See furniture &amp; appliances available for 48-hour delivery near you
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close city selector"
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/15 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* GPS Detection CTA */}
          <div className="bg-primary-50/70 border border-primary-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Auto-detect your current city
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Uses browser GPS to match you with the nearest RentEase hub
              </p>
            </div>
            <button
              type="button"
              onClick={() => void detectLocation()}
              disabled={isDetecting}
              className="btn-primary !py-2.5 !px-4 text-sm gap-2 shrink-0 disabled:opacity-70"
            >
              {isDetecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Detecting...
                </>
              ) : (
                <>
                  <Navigation className="w-4 h-4" />
                  Detect My Location (GPS)
                </>
              )}
            </button>
          </div>

          {/* Error / Non-serviceable Fallback Alert */}
          {detectionError && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">{detectionError}</p>
                <p className="text-xs text-amber-700 mt-1">
                  We&apos;re expanding rapidly across India. Pick any serviceable city below to browse available rentals.
                </p>
              </div>
            </div>
          )}

          {/* City Grid */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Serviceable Cities
              </h3>
              {selectedCity && (
                <span className="text-xs text-primary-600 font-medium">
                  Current: {selectedCity}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {cities.map((city) => {
                const isSelected =
                  selectedCity?.toLowerCase() === city.name.toLowerCase();
                return (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => setSelectedCity(city.name)}
                    className={cn(
                      'group relative flex flex-col items-start p-3.5 rounded-2xl border-2 text-left transition-all duration-150',
                      isSelected
                        ? 'border-primary-600 bg-primary-50/70 shadow-sm'
                        : 'border-gray-100 bg-white hover:border-primary-300 hover:bg-gray-50'
                    )}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-xl flex items-center justify-center transition-colors',
                          isSelected
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-600 group-hover:bg-primary-100 group-hover:text-primary-700'
                        )}
                      >
                        <Building2 className="w-4 h-4" />
                      </div>
                      {isSelected ? (
                        <span className="w-5 h-5 rounded-full bg-primary-600 text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : city.popular ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent-50 text-accent-700">
                          <Sparkles className="w-2.5 h-2.5" />
                          Fast
                        </span>
                      ) : null}
                    </div>

                    <span className="text-sm font-bold text-gray-900">
                      {city.name}
                    </span>
                    <span className="text-[11px] text-gray-500 mt-0.5">
                      {city.region} · {city.deliveryEta}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Serviceability Fallback Note */}
          <p className="text-xs text-center text-gray-400 pt-1">
            Don&apos;t see your city? Select the nearest metro hub to preview our catalog — new cities are added every month.
          </p>
        </div>
      </div>
    </div>
  );
}
