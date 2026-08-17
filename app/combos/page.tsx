'use client';

import { useEffect, useState } from 'react';
import { getComboPacks, formatPrice } from '@/lib/data';
import Link from 'next/link';
import { Package } from 'lucide-react';
import type { ComboPack, Product } from '@/lib/supabase/types';

export default function CombosPage() {
  const [combos, setCombos] = useState<{ combo: ComboPack; items: { product: Product; quantity: number }[] }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getComboPacks().then((data) => { setCombos(data); setLoading(false); }); }, []);

  if (loading) return <div className="container-custom py-12"><div className="h-64 animate-pulse rounded-2xl bg-secondary" /></div>;
  if (combos.length === 0) return null;

  return (
    <div className="container-custom py-8">
      <h1 className="mb-6 text-2xl font-bold">কম্বো প্যাক</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {combos.map(({ combo, items }) => {
          const savings = combo.regular_total - combo.combo_price;
          return (
            <Link key={combo.id} href={`/combo/${combo.slug}`} className="group rounded-2xl border border-border bg-card p-4 transition-shadow hover:shadow-lg">
              {combo.images?.[0] && <img src={combo.images[0]} alt={combo.name_bn} className="mb-3 h-40 w-full rounded-lg object-cover" />}
              <p className="font-bold group-hover:text-primary">{combo.name_bn}</p>
              <p className="text-sm text-muted-foreground">{items.length} টি প্রোডাক্ট</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-xl font-bold text-primary">{formatPrice(combo.combo_price)}</span>
                <span className="text-sm text-muted-foreground line-through">{formatPrice(combo.regular_total)}</span>
              </div>
              <p className="text-sm text-green-600">সাশ্রয়: {formatPrice(savings)}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
