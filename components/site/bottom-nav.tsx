'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, Package, Layers, Tag, Wrench, BookOpen, Phone } from 'lucide-react';
import { useLang } from './language-provider';

const NAV_ITEMS = [
  { href: '/', labelBn: 'হোম', labelEn: 'Home', icon: Home },
  { href: '/categories', labelBn: 'ক্যাটাগরি', labelEn: 'Categories', icon: LayoutGrid },
  { href: '/all-products', labelBn: 'সকল প্রোডাক্ট', labelEn: 'All Products', icon: Package },
  { href: '/combos', labelBn: 'কম্বো', labelEn: 'Combos', icon: Layers },
  { href: '/offers', labelBn: 'অফার', labelEn: 'Offers', icon: Tag },
  { href: '/services', labelBn: 'সার্ভিসসমূহ', labelEn: 'Services', icon: Wrench },
  { href: '/blog', labelBn: 'ব্লগ', labelEn: 'Blog', icon: BookOpen },
  { href: '/contact', labelBn: 'যোগাযোগ', labelEn: 'Contact', icon: Phone },
];

export function BottomNav() {
  const pathname = usePathname();
  const { lang, t } = useLang();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
      aria-label={t('নেভিগেশন', 'Navigation')}
    >
      <ul className="flex items-center justify-center gap-1 px-2 py-1.5 no-scrollbar md:gap-2 md:py-2">
        {NAV_ITEMS.map(({ href, labelBn, labelEn, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-medium transition-colors md:px-4 md:py-1.5 md:text-xs ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
              >
                <Icon className="h-4 w-4 md:h-4 md:w-4" />
                <span className="whitespace-nowrap">{lang === 'en' ? labelEn : labelBn}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
