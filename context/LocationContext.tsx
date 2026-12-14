'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

export interface CityOption {
  name: string;
  region: string;
  deliveryEta: string;
  popular?: boolean;
}

export const SUPPORTED_CITY_OPTIONS: readonly CityOption[] = [
  { name: 'Delhi', region: 'Delhi NCR', deliveryEta: '24–48 hrs', popular: true },
  { name: 'Noida', region: 'Delhi NCR', deliveryEta: '24–48 hrs', popular: true },
  { name: 'Ghaziabad', region: 'Delhi NCR', deliveryEta: '24–48 hrs', popular: true },
  { name: 'Gurugram', region: 'Delhi NCR', deliveryEta: '24–48 hrs', popular: true },
  { name: 'Bengaluru', region: 'Karnataka', deliveryEta: '24–48 hrs', popular: true },
  { name: 'Mumbai', region: 'Maharashtra', deliveryEta: '48 hrs' },
  { name: 'Hyderabad', region: 'Telangana', deliveryEta: '48 hrs' },
  { name: 'Pune', region: 'Maharashtra', deliveryEta: '48 hrs' },
  { name: 'Chennai', region: 'Tamil Nadu', deliveryEta: '48 hrs' },
] as const;

export const SUPPORTED_CITIES = SUPPORTED_CITY_OPTIONS.map((c) => c.name);

export type ServiceCity = string;

const STORAGE_KEY = 'rentease-city';
const COOKIE_NAME = 'rentease_city';

const CITY_ALIASES: Record<string, string> = {
  delhi: 'Delhi',
  'new delhi': 'Delhi',
  'delhi ncr': 'Delhi',
  noida: 'Noida',
  'greater noida': 'Noida',
  ghaziabad: 'Ghaziabad',
  gurugram: 'Gurugram',
  gurgaon: 'Gurugram',
  bengaluru: 'Bengaluru',
  bangalore: 'Bengaluru',
  mumbai: 'Mumbai',
  'navi mumbai': 'Mumbai',
  thane: 'Mumbai',
  hyderabad: 'Hyderabad',
  secunderabad: 'Hyderabad',
  pune: 'Pune',
  'pimpri-chinchwad': 'Pune',
  chennai: 'Chennai',
};

export function normalizeCityName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (CITY_ALIASES[lower]) {
    return CITY_ALIASES[lower];
  }

  const exact = SUPPORTED_CITIES.find((c) => c.toLowerCase() === lower);
  return exact || null;
}

function readCityCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${COOKIE_NAME}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      try {
        return decodeURIComponent(trimmed.slice(prefix.length));
      } catch {
        return null;
      }
    }
  }
  return null;
}

function writeCityCookie(city: string) {
  if (typeof document === 'undefined') return;
  const maxAge = 60 * 60 * 24 * 30; // 30 days
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(city)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

interface LocationContextType {
  selectedCity: string | null;
  setSelectedCity: (city: string) => void;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  openModal: () => void;
  closeModal: () => void;
  detectLocation: () => Promise<string | null>;
  isDetecting: boolean;
  detectionError: string | null;
  clearDetectionError: () => void;
  cities: readonly CityOption[];
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

interface ReverseGeocodeResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  localityInfo?: {
    administrative?: Array<{ name?: string; description?: string }>;
  };
}

function matchDetectedCity(data: ReverseGeocodeResponse): {
  matched: string | null;
  detectedLabel: string | null;
} {
  const candidates: string[] = [];
  if (data.city) candidates.push(data.city);
  if (data.locality) candidates.push(data.locality);
  if (data.principalSubdivision) candidates.push(data.principalSubdivision);
  if (Array.isArray(data.localityInfo?.administrative)) {
    for (const entry of data.localityInfo.administrative) {
      if (entry?.name) candidates.push(entry.name);
    }
  }

  for (const candidate of candidates) {
    const direct = normalizeCityName(candidate);
    if (direct) {
      return { matched: direct, detectedLabel: candidate };
    }
    const lower = candidate.toLowerCase();
    for (const [alias, canonical] of Object.entries(CITY_ALIASES)) {
      if (lower.includes(alias)) {
        return { matched: canonical, detectedLabel: candidate };
      }
    }
  }

  const detectedLabel = data.city || data.locality || data.principalSubdivision || null;
  return { matched: null, detectedLabel };
}

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [selectedCity, setSelectedCityState] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectionError, setDetectionError] = useState<string | null>(null);

  useEffect(() => {
    let storedCity: string | null = null;
    try {
      storedCity = normalizeCityName(localStorage.getItem(STORAGE_KEY));
    } catch {
      // Ignore storage errors in restricted environments
    }

    if (!storedCity) {
      storedCity = normalizeCityName(readCityCookie());
    }

    if (storedCity) {
      setSelectedCityState(storedCity);
      writeCityCookie(storedCity);
    } else {
      setIsModalOpen(true);
    }
  }, []);

  const setSelectedCity = useCallback((city: string) => {
    const normalized = normalizeCityName(city) || city.trim();
    if (!normalized) return;

    setSelectedCityState(normalized);
    setDetectionError(null);
    setIsModalOpen(false);

    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors in restricted environments
    }
    writeCityCookie(normalized);
  }, []);

  const openModal = useCallback(() => {
    setDetectionError(null);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const clearDetectionError = useCallback(() => {
    setDetectionError(null);
  }, []);

  const detectLocation = useCallback(async (): Promise<string | null> => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setDetectionError('Geolocation is not supported by your browser. Please select your city below.');
      return null;
    }

    setIsDetecting(true);
    setDetectionError(null);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000,
        });
      });

      const { latitude, longitude } = position.coords;
      const res = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
          latitude
        )}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`
      );

      if (!res.ok) {
        throw new Error('Reverse geocoding failed');
      }

      const data: ReverseGeocodeResponse = await res.json();
      const { matched, detectedLabel } = matchDetectedCity(data);

      if (matched) {
        setSelectedCity(matched);
        return matched;
      }

      setDetectionError(
        detectedLabel
          ? `We detected "${detectedLabel}", which is not yet serviceable. Please select one of our supported cities below.`
          : 'Your current location is outside our supported cities. Please select a serviceable city below.'
      );
      return null;
    } catch (err: unknown) {
      const geoErr = err as { code?: number; message?: string };
      if (geoErr?.code === 1) {
        setDetectionError(
          'Location permission was denied. Please allow location access or choose your city manually.'
        );
      } else if (geoErr?.code === 2) {
        setDetectionError(
          'Your location could not be determined right now. Please select your city manually.'
        );
      } else if (geoErr?.code === 3) {
        setDetectionError(
          'Location detection timed out. Please try again or choose your city manually.'
        );
      } else {
        setDetectionError(
          'Could not detect your city automatically. Please select your city from the list below.'
        );
      }
      return null;
    } finally {
      setIsDetecting(false);
    }
  }, [setSelectedCity]);

  return (
    <LocationContext.Provider
      value={{
        selectedCity,
        setSelectedCity,
        isModalOpen,
        setIsModalOpen,
        openModal,
        closeModal,
        detectLocation,
        isDetecting,
        detectionError,
        clearDetectionError,
        cities: SUPPORTED_CITY_OPTIONS,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation(): LocationContextType {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}
