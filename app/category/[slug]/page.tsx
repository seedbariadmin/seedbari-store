'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { ProductCard } from '@/components/site/product-card';
import { ThemeWrapper } from '@/components/site/theme-wrapper';
import { getCategoryBySlug, getProducts, getCategories } from '@/lib/data';
import type { Category, Product } from '@/lib/supabase/types';
import { SlidersHorizontal, X } from 'lucide-react';

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('default');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    Promise.all([
      getCategoryBySlug(slug),
      getProducts({ category_id: undefined }),
      getCategories(),
    ]).then(([cat, prods, cats]) => {
      setCategory(cat);
      setProducts(prods);
      setCategories(cats);
      setLoading(false);
    });
  }, [slug]);

  const categoryProducts = useMemo(() => {
    let result = products.filter((p) => p.category_id === category?.id);
    switch (sortBy) {
      case 'price_low':
        result.sort((a, b) => (a.sale_price || a.regular_price) - (b.sale_price || b.regular_price));
        break;
      case 'price_high':
        result.sort((a, b) => (b.sale_price || b.regular_price) - (a.sale_price || a.regular_price));
        break;
      case 'newest':
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
    }
    return result;
  }, [products, category, sortBy]);

  if (!loading && !category) {
    return (
      <div className="container-custom py-12 text-center">
        <h1 className="text-2xl font-bold">ক্যাটাগরি পাওয়া যায়নি</h1>
        <a href="/categories" className="mt-4 inline-block text-primary hover:underline">সকল ক্যাটাগরি দেখুন</a>
      </div>
    );
  }

  return (
    <div>
      {/* Category banner */}
      {category?.banner && (
        <div className="relative h-48 overflow-hidden bg-secondary sm:h-64">
          <img src={category.banner} alt={category.name_bn} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-black/30" />
          <div className="absolute inset-0 flex items-center justify-center">
            <h1 className="text-2xl font-bold text-white sm:text-4xl">{category.name_bn}</h1>
          </div>
        </div>
      )}

      <div className="container-custom py-6">
        {!category?.banner && (
          <div className="mb-6">
            <h1 className="text-2xl font-bold sm:text-3xl">{category?.name_bn}</h1>
            {category?.description && <p className="mt-2 text-sm text-muted-foreground">{category.description}</p>}
            <p className="mt-1 text-sm text-muted-foreground">{categoryProducts.length} টি প্রোডাক্ট</p>
          </div>
        )}

        {category?.banner && (
          <div className="mb-4">
            {category?.description && <p className="text-sm text-muted-foreground">{category.description}</p>}
            <p className="mt-2 text-sm text-muted-foreground">{categoryProducts.length} টি প্রোডাক্ট</p>
          </div>
        )}

        <div className="flex gap-6">
          {/* Desktop sidebar - subcategories */}
          <aside className="hidden w-56 shrink-0 md:block">
            <div className="sticky top-32 rounded-2xl border border-border bg-card p-5">
              <h3 className="mb-3 font-semibold">ক্যাটাগরি</h3>
              <div className="space-y-1">
                {categories.map((cat) => (
                  <a
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className={`block rounded-lg px-3 py-2 text-sm transition-colors hover:bg-secondary ${
                      cat.id === category?.id ? 'bg-secondary font-medium text-primary' : 'text-muted-foreground'
                    }`}
                  >
                    {cat.name_bn}
                  </a>
                ))}
              </div>
            </div>
          </aside>

          <div className="flex-1">
            {/* Sort bar */}
            <div className="mb-4 flex items-center justify-between gap-2">
              <button
                onClick={() => setShowFilters(true)}
                className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium md:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                ক্যাটাগরি
              </button>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-input bg-background px-4 py-2 text-sm outline-none focus:border-primary"
              >
                <option value="default">ডিফল্ট</option>
                <option value="newest">নতুন</option>
                <option value="price_low">কম থেকে বেশি দাম</option>
                <option value="price_high">বেশি থেকে কম দাম</option>
              </select>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="aspect-square animate-pulse rounded-2xl bg-secondary" />
                ))}
              </div>
            ) : categoryProducts.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card p-12 text-center">
                <p className="text-muted-foreground">এই ক্যাটাগরিতে কোন প্রোডাক্ট নেই</p>
              </div>
            ) : (
              <ThemeWrapper>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {categoryProducts.map((product) => (
                    <ProductCard key={product.id} product={product} stackedActions />
                  ))}
                </div>
              </ThemeWrapper>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showFilters && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowFilters(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-y-auto rounded-t-2xl bg-background p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">ক্যাটাগরি</h2>
              <button onClick={() => setShowFilters(false)}><X className="h-6 w-6" /></button>
            </div>
            <div className="space-y-1">
              {categories.map((cat) => (
                <a
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className={`block rounded-lg px-3 py-2 text-sm ${cat.id === category?.id ? 'bg-secondary font-medium text-primary' : 'text-muted-foreground'}`}
                >
                  {cat.name_bn}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
