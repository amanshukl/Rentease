'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export const SUPPORTED_CITIES = [
  'Bangalore',
  'Delhi',
  'Mumbai',
  'Hyderabad',
  'Chennai',
  'Pune',
] as const;

export type ServiceCity = (typeof SUPPORTED_CITIES)[number];

const STORAGE_KEY = 'rentease-city';
const DEFAULT_CITY: ServiceCity = 'Bangalore';

interface CityContextType {
  selectedCity: ServiceCity;
  setSelectedCity: (city: ServiceCity) => void;
  cities: readonly ServiceCity[];
}

const CityContext = createContext<CityContextType | undefined>(undefined);

function isSupportedCity(value: unknown): value is ServiceCity {
  return typeof value === 'string' && (SUPPORTED_CITIES as readonly string[]).includes(value);
}

export function CityProvider({ children }: { children: React.ReactNode }) {
  const [selectedCity, setSelectedCityState] = useState<ServiceCity>(DEFAULT_CITY);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (isSupportedCity(saved)) {
        setSelectedCityState(saved);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const setSelectedCity = useCallback((city: ServiceCity) => {
    setSelectedCityState(city);
    try {
      localStorage.setItem(STORAGE_KEY, city);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  return (
    <CityContext.Provider
      value={{
        selectedCity,
        setSelectedCity,
        cities: SUPPORTED_CITIES,
      }}
    >
      {children}
    </CityContext.Provider>
  );
}

export function useCity(): CityContextType {
  const context = useContext(CityContext);
  if (context === undefined) {
    throw new Error('useCity must be used within a CityProvider');
  }
  return context;
}
