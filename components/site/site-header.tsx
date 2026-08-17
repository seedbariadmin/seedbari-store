'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Search, ShoppingCart, User, Menu, X, Phone, Globe } from 'lucide-react';
import { useCart } from './cart-provider';
import { useLang } from './language-provider';
import { getNavigation, getSiteSettings } from '@/lib/data';
import type { Navigation, SiteSettings } from '@/lib/supabase/types';
import { useRouter } from 'next/navigation';

export function SiteHeader() {
  const [nav, setNav] = useState<Navigation[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { count } = useCart();
  const { lang, setLang, t, tDb } = useLang();
  const router = useRouter();

  useEffect(() => {
    getNavigation().then(setNav);
    getSiteSettings().then(setSettings);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/all-products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setMobileOpen(false);
    }
  };

  return (
    <>
      <div className="sticky top-0 z-50">
        {/* Announcement bar space — rendered in layout, but we need the
            sticky wrapper to start above it. The announcement bar is
            not sticky, so it scrolls away naturally. */}
        <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          {/* Top bar */}
          <div className="hidden border-b border-border bg-secondary/30 md:block">
            <div className="container-custom flex items-center justify-between py-1.5 text-xs text-muted-foreground">
              <span>{t('সারাদেশে ক্যাশ অন ডেলিভারি', 'Cash on Delivery Nationwide')}</span>
              <div className="flex items-center gap-4">
                {settings?.phone && (
                  <a href={`tel:${settings.phone}`} className="flex items-center gap-1 hover:text-foreground">
                    <Phone className="h-3 w-3" />
                    {settings.phone}
                  </a>
                )}
                <Link href="/track-order" className="hover:text-foreground">{t('অর্ডার ট্র্যাকিং', 'Track Order')}</Link>
                <Link href="/account" className="hover:text-foreground">{t('আমার অ্যাকাউন্ট', 'My Account')}</Link>
                <button onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')} className="flex items-center gap-1 hover:text-foreground">
                  <Globe className="h-3 w-3" />
                  {lang === 'bn' ? 'English' : 'বাংলা'}
                </button>
              </div>
            </div>
          </div>

          {/* Main header */}
          <div className="container-custom">
            <div className="flex items-center justify-between gap-4 py-2">
              {/* Mobile menu button */}
              <button
                className="md:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="মেনু"
              >
                <Menu className="h-6 w-6" />
              </button>

              {/* Logo */}
              <Link href="/" className="flex items-center gap-2">
                {settings?.logo ? (
                  <img src={settings.logo} alt={settings.website_name} className="h-12 w-auto sm:h-14" />
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                      <span className="text-xl font-bold">S</span>
                    </div>
                    <div className="hidden sm:block">
                      <div className="text-lg font-bold tracking-tight text-primary">SEED BARI</div>
                      <div className="text-[10px] text-muted-foreground">{t('বীজ • গাছ • কৃষি পণ্য', 'Seeds • Plants • Agro')}</div>
                    </div>
                  </div>
                )}
              </Link>

              {/* Search bar - desktop */}
              <form onSubmit={handleSearch} className="hidden flex-1 max-w-xl md:block">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('বীজ, গাছ বা পণ্য খুঁজুন...', 'Search seeds, plants or products...')}
                    className="w-full rounded-full border border-input bg-secondary/30 py-2.5 pl-4 pr-12 text-sm outline-none transition-colors focus:border-primary focus:bg-background"
                  />
                  <button
                    type="submit"
                    className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full bg-primary p-2 text-primary-foreground transition-colors hover:bg-primary/90"
                    aria-label="সার্চ"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </div>
              </form>

              {/* Right actions */}
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  className="rounded-lg p-2 hover:bg-secondary md:hidden"
                  onClick={() => setSearchOpen(!searchOpen)}
                  aria-label={t('সার্চ', 'Search')}
                >
                  <Search className="h-5 w-5" />
                </button>
                <Link
                  href="/account"
                  className="rounded-lg p-2 hover:bg-secondary"
                  aria-label={t('অ্যাকাউন্ট', 'Account')}
                >
                  <User className="h-5 w-5" />
                </Link>
                <Link
                  href="/cart"
                  className="relative rounded-lg p-2 hover:bg-secondary"
                  aria-label={t('কার্ট', 'Cart')}
                >
                  <ShoppingCart className="h-5 w-5" />
                  {count > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-bold text-destructive-foreground">
                      {count}
                    </span>
                  )}
                </Link>
              </div>
            </div>

            {/* Mobile search */}
            {searchOpen && (
              <form onSubmit={handleSearch} className="pb-3 md:hidden">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('বীজ, গাছ বা পণ্য খুঁজুন...', 'Search seeds, plants or products...')}
                    className="w-full rounded-full border border-input bg-secondary/30 py-2.5 pl-4 pr-12 text-sm outline-none focus:border-primary"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full bg-primary p-2 text-primary-foreground"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </header>

        {/* Desktop nav — outside header so it's always visible below it */}
        <nav className="hidden border-b border-border bg-background shadow-sm md:block">
          <div className="container-custom">
            <ul className="flex items-center gap-1 py-2">
              {nav.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.url}
                    className="block rounded-lg px-4 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    {tDb(item.title)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-80 max-w-[85vw] overflow-y-auto bg-background shadow-xl animate-slide-in">
            <div className="flex items-center justify-between border-b border-border p-4">
              <span className="text-lg font-bold text-primary">SEED BARI</span>
              <button onClick={() => setMobileOpen(false)} aria-label="বন্ধ করুন">
                <X className="h-6 w-6" />
              </button>
            </div>
            <ul className="py-2">
              {nav.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.url}
                    onClick={() => setMobileOpen(false)}
                    className="block px-6 py-3 text-base font-medium hover:bg-secondary"
                  >
                    {tDb(item.title)}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="border-t border-border p-4">
              {settings?.phone && (
                <a href={`tel:${settings.phone}`} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  {settings.phone}
                </a>
              )}
              <button onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')} className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Globe className="h-4 w-4" />
                {lang === 'bn' ? 'English' : 'বাংলা'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
