'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import { useCity, ServiceCity } from '@/context/CityContext';
import { formatCurrency } from '@/lib/utils';
import {
  Sofa,
  ShoppingCart,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  Shield,
  ChevronDown,
  MapPin,
  Search,
  Loader2,
  ArrowRight,
} from 'lucide-react';

interface SearchSuggestion {
  _id: string;
  name: string;
  category: string;
  subcategory: string;
  monthlyRent: number;
  images: string[];
}

interface NavLinkItem {
  label: string;
  href: string;
  matchKey: 'packages' | 'furniture' | 'appliance';
}

const NAV_LINKS: NavLinkItem[] = [
  { label: 'Packages', href: '/packages', matchKey: 'packages' },
  { label: 'Furniture', href: '/products?category=furniture', matchKey: 'furniture' },
  { label: 'Appliances', href: '/products?category=appliance', matchKey: 'appliance' },
];

function NavLinkList({
  variant,
  onNavigate,
}: {
  variant: 'desktop' | 'mobile';
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawCat = (searchParams.get('category') || '').toLowerCase();
  const activeCat =
    rawCat === 'appliances' ? 'appliance' : rawCat === 'furnitures' ? 'furniture' : rawCat;

  const isActive = (matchKey: NavLinkItem['matchKey']) => {
    if (matchKey === 'packages') return pathname.startsWith('/packages');
    return (
      (pathname === '/products' || pathname === `/${matchKey}` || pathname === `/${matchKey}s`) &&
      activeCat === matchKey
    );
  };

  if (variant === 'desktop') {
    return (
      <div className="hidden lg:flex items-center gap-1">
        {NAV_LINKS.map((link) => {
          const active = isActive(link.matchKey);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                active
                  ? 'text-primary-700 bg-primary-50 font-semibold'
                  : 'text-gray-600 hover:text-primary-600 hover:bg-primary-50'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <>
      {NAV_LINKS.map((link) => {
        const active = isActive(link.matchKey);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`block px-4 py-3 text-sm font-medium rounded-xl transition-all ${
              active
                ? 'text-primary-700 bg-primary-50 font-semibold'
                : 'text-gray-700 hover:text-primary-600 hover:bg-primary-50'
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}

export default function Navbar() {
  const router = useRouter();
  const { data: session } = useSession();
  const { itemCount } = useCart();
  const { selectedCity, setSelectedCity, cities } = useCity();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [cityMenuOpen, setCityMenuOpen] = useState(false);

  // Live search state
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const cityMenuRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
      if (cityMenuRef.current && !cityMenuRef.current.contains(target)) {
        setCityMenuOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced live search suggestions
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setSearchLoading(false);
      return;
    }

    const controller = new AbortController();
    setSearchLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?search=${encodeURIComponent(trimmed)}&limit=6`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          const list: SearchSuggestion[] = data.products || [];
          // If $text search returns empty (partial word), try broad catalog filter
          if (list.length === 0) {
            const fallbackRes = await fetch(`/api/products?limit=24`, {
              signal: controller.signal,
            });
            if (fallbackRes.ok) {
              const fallbackData = await fallbackRes.json();
              const q = trimmed.toLowerCase();
              const matched = (fallbackData.products || []).filter(
                (p: SearchSuggestion) =>
                  p.name.toLowerCase().includes(q) ||
                  p.category.toLowerCase().includes(q) ||
                  p.subcategory.toLowerCase().includes(q)
              );
              setSuggestions(matched.slice(0, 6));
            }
          } else {
            setSuggestions(list);
          }
        }
      } catch (err: unknown) {
        if ((err as { name?: string })?.name !== 'AbortError') {
          setSuggestions([]);
        }
      } finally {
        setSearchLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/products');
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 h-16">
            {/* Left: Logo + City Selector */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="p-2 bg-primary-600 rounded-xl text-white group-hover:bg-primary-700 transition-colors">
                  <Sofa className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold text-gray-900">
                  Rent<span className="text-primary-600">Ease</span>
                </span>
              </Link>

              {/* City Selector Dropdown */}
              <div className="relative" ref={cityMenuRef}>
                <button
                  type="button"
                  onClick={() => setCityMenuOpen((prev) => !prev)}
                  aria-label="Select service city"
                  aria-expanded={cityMenuOpen}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs sm:text-sm font-medium text-gray-700 bg-gray-50 hover:bg-primary-50 hover:text-primary-700 border border-gray-200 rounded-xl transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                  <span className="max-w-[82px] sm:max-w-[110px] truncate">{selectedCity}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                      cityMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {cityMenuOpen && (
                  <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 animate-fade-in">
                    <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Select City
                    </p>
                    {cities.map((city: ServiceCity) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => {
                          setSelectedCity(city);
                          setCityMenuOpen(false);
                        }}
                        className={`flex items-center justify-between w-full px-3 py-2 text-sm text-left transition-colors ${
                          selectedCity === city
                            ? 'bg-primary-50 text-primary-700 font-semibold'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-primary-500" />
                          {city}
                        </span>
                        {selectedCity === city && (
                          <span className="w-2 h-2 rounded-full bg-primary-600" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Center: Live Search Bar (Desktop & Tablet) */}
            <div ref={searchContainerRef} className="hidden md:block flex-1 max-w-md relative">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchOpen(false);
                  }}
                  placeholder="Search for sofas, beds, washing machines..."
                  className="w-full pl-10 pr-9 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent placeholder-gray-400 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchQuery('');
                      setSuggestions([]);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </form>

              {/* Live Suggestions Dropdown */}
              {searchOpen && searchQuery.trim().length >= 2 && (
                <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                  {searchLoading ? (
                    <div className="flex items-center justify-center gap-2 py-6 text-sm text-gray-500">
                      <Loader2 className="w-4 h-4 animate-spin text-primary-600" />
                      Searching products...
                    </div>
                  ) : suggestions.length > 0 ? (
                    <div>
                      <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
                        {suggestions.map((item) => (
                          <Link
                            key={item._id}
                            href={`/products/${item._id}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-primary-50/60 transition-colors"
                          >
                            <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                              <Image
                                src={item.images?.[0] || '/images/placeholder.svg'}
                                alt={item.name}
                                fill
                                className="object-cover"
                                sizes="40px"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = '/images/placeholder.svg';
                                }}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-gray-500 capitalize">
                                {item.subcategory} · {item.category}
                              </p>
                            </div>
                            <span className="text-xs font-semibold text-primary-600 shrink-0">
                              {formatCurrency(item.monthlyRent)}/mo
                            </span>
                          </Link>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="flex items-center justify-center gap-1.5 w-full py-2.5 text-xs font-semibold text-primary-600 bg-gray-50 hover:bg-primary-50 border-t border-gray-100 transition-colors"
                      >
                        View all results for &ldquo;{searchQuery.trim()}&rdquo;
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="px-4 py-5 text-center">
                      <p className="text-sm text-gray-500">No matching products found</p>
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="mt-1.5 text-xs font-semibold text-primary-600 hover:underline"
                      >
                        Search full catalog
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Links, Cart, Auth */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Desktop Links */}
              <Suspense fallback={null}>
                <NavLinkList variant="desktop" />
              </Suspense>

              {/* Cart */}
              <Link
                href="/cart"
                aria-label="Shopping cart"
                className="relative p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all duration-200"
              >
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 flex items-center justify-center text-[10px] font-bold text-white bg-primary-600 rounded-full ring-2 ring-white">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </Link>

              {/* User Menu (Desktop) */}
              <div className="hidden md:block">
                {session?.user ? (
                  <div className="relative" ref={userMenuRef}>
                    <button
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className="flex items-center gap-2 px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200"
                    >
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-primary-600" />
                      </div>
                      <span className="hidden xl:inline max-w-[100px] truncate">
                        {session.user.name}
                      </span>
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    </button>

                    {userMenuOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 animate-fade-in">
                        <div className="px-4 py-2 border-b border-gray-100">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {session.user.name}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {session.user.email}
                          </p>
                        </div>
                        <Link
                          href="/dashboard"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          Dashboard
                        </Link>
                        {session.user.role === 'admin' && (
                          <Link
                            href="/admin"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Shield className="w-4 h-4" />
                            Admin Panel
                          </Link>
                        )}
                        <div className="border-t border-gray-100 mt-1 pt-1">
                          <button
                            onClick={() => {
                              setUserMenuOpen(false);
                              signOut();
                            }}
                            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <Link href="/auth/signin" className="btn-ghost text-sm !px-3">
                      Sign In
                    </Link>
                    <Link href="/auth/signup" className="btn-primary text-sm !px-4 !py-2">
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile / Tablet Menu Toggle */}
              <button
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="lg:hidden p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />

          {/* Drawer */}
          <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2"
              >
                <div className="p-1.5 bg-primary-600 rounded-lg text-white">
                  <Sofa className="w-4 h-4" />
                </div>
                <span className="text-lg font-bold text-gray-900">
                  Rent<span className="text-primary-600">Ease</span>
                </span>
              </Link>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Search */}
            <div className="p-4 border-b border-gray-100 md:hidden">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sofas, beds, appliances..."
                  className="input-field pl-9 !py-2.5 text-sm"
                />
              </form>
            </div>

            {/* User info */}
            {session?.user && (
              <div className="p-4 bg-gray-50 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-primary-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {session.user.name}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{session.user.email}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              <Suspense fallback={null}>
                <NavLinkList
                  variant="mobile"
                  onNavigate={() => setMobileOpen(false)}
                />
              </Suspense>

              {session?.user && (
                <>
                  <hr className="my-2 border-gray-100" />
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Link>
                  {session.user.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
                    >
                      <Shield className="w-4 h-4" />
                      Admin Panel
                    </Link>
                  )}
                </>
              )}
            </div>

            <div className="p-4 border-t border-gray-100 bg-white">
              {session?.user ? (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                  }}
                  className="btn-danger w-full justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/auth/signin"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary w-full justify-center"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/auth/signup"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full justify-center"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
