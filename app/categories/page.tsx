'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCategories } from '@/lib/data';
import type { Category } from '@/lib/supabase/types';
import { Sprout, ChevronRight } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories().then((c) => {
      setCategories(c);
      setLoading(false);
    });
  }, []);

  return (
    <div className="container-custom py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">ক্যাটাগরি</h1>
        <p className="mt-1 text-sm text-muted-foreground">আমাদের সকল ক্যাটাগরি ব্রাউজ করুন</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-2xl bg-secondary" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/30 hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-secondary/30">
                {cat.image ? (
                  <img src={cat.image} alt={cat.name_bn} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Sprout className="h-12 w-12 text-primary/40" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-foreground group-hover:text-primary">{cat.name_bn}</h3>
                {cat.name_en && <p className="text-xs text-muted-foreground">{cat.name_en}</p>}
                {cat.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{cat.description}</p>}
                <div className="mt-2 flex items-center gap-1 text-sm font-medium text-primary">
                  ব্রাউজ করুন
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
