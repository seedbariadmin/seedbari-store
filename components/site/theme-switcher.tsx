'use client';

import { useEffect, useState } from 'react';
import { Palette, Check } from 'lucide-react';

export type HomePageTheme = 'theme1' | 'theme2' | 'theme3';

const THEME_KEY = 'sb_homepage_theme';

export function getStoredTheme(): HomePageTheme {
  if (typeof window === 'undefined') return 'theme1';
  return (localStorage.getItem(THEME_KEY) as HomePageTheme) || 'theme1';
}

export function setStoredTheme(theme: HomePageTheme) {
  localStorage.setItem(THEME_KEY, theme);
  window.dispatchEvent(new Event('sb-theme-change'));
}

const THEMES = [
  { key: 'theme1' as const, label: 'Premium Store', subtitle: 'Clean & Elegant', color: 'bg-emerald-500' },
  { key: 'theme2' as const, label: 'Farm & Nature', subtitle: 'Organic & Natural', color: 'bg-green-600' },
  { key: 'theme3' as const, label: 'Marketplace', subtitle: 'Bold & Modern', color: 'bg-orange-500' },
];

export function ThemeSwitcher({ defaultTheme }: { defaultTheme: HomePageTheme }) {
  const [theme, setTheme] = useState<HomePageTheme>(defaultTheme);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const stored = getStoredTheme();
    setTheme(stored);
    const handler = () => setTheme(getStoredTheme());
    window.addEventListener('sb-theme-change', handler);
    return () => window.removeEventListener('sb-theme-change', handler);
  }, []);

  const onChange = (t: HomePageTheme) => {
    setTheme(t);
    setStoredTheme(t);
    setOpen(false);
  };

  return (
    <>
      {/* Floating button — right side, upper-middle */}
      <div className="fixed right-3 top-1/2 z-50 -translate-y-1/2 sm:right-4">
        <button
          onClick={() => setOpen(!open)}
          className="group flex h-12 w-12 items-center justify-center rounded-full bg-card/95 shadow-lg ring-1 ring-border backdrop-blur-sm transition-all hover:shadow-xl hover:ring-primary/40 active:scale-90"
          aria-label="Change homepage theme"
        >
          <Palette className="h-5 w-5 text-primary transition-transform group-hover:rotate-12" />
        </button>
      </div>

      {/* Dropdown panel */}
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="fixed right-3 top-1/2 z-50 mt-2 w-64 -translate-y-1/2 translate-x-0 rounded-2xl border border-border bg-card p-3 shadow-2xl sm:right-4">
            <div className="mb-3 flex items-center gap-2 px-1">
              <Palette className="h-4 w-4 text-primary" />
              <p className="text-sm font-bold text-foreground">Homepage Theme</p>
            </div>
            <div className="space-y-1.5">
              {THEMES.map((t) => (
                <button
                  key={t.key}
                  onClick={() => onChange(t.key)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                    theme === t.key
                      ? 'bg-primary/10 ring-1 ring-primary/30'
                      : 'hover:bg-secondary'
                  }`}
                >
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${t.color} text-white`}>
                    {theme === t.key ? <Check className="h-4 w-4" /> : <span className="text-xs font-bold">{t.key.slice(5)}</span>}
                  </span>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${theme === t.key ? 'text-primary' : 'text-foreground'}`}>{t.label}</p>
                    <p className="text-xs text-muted-foreground">{t.subtitle}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
