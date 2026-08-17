'use client';

import { useEffect, useState } from 'react';
import { getComboPackBySlug, getComboPacks, formatPrice } from '@/lib/data';
import { supabase } from '@/lib/supabase/client';
import { ShoppingCart, Check, X, Package } from 'lucide-react';
import { toast } from '@/components/site/toast-provider';
import type { ComboPack, Product } from '@/lib/supabase/types';

export default function ComboPage({ params }: { params: { slug: string } }) {
  const [comboData, setComboData] = useState<{ combo: ComboPack; items: { product: Product; quantity: number }[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getComboPackBySlug(params.slug).then((data) => {
      setComboData(data);
      setLoading(false);
    });
  }, [params.slug]);

  if (loading) return <div className="container-custom py-12"><div className="h-96 animate-pulse rounded-2xl bg-secondary" /></div>;
  if (!comboData) return <div className="container-custom py-12 text-center"><p className="text-muted-foreground">কম্বো প্যাক পাওয়া যায়নি</p></div>;

  const { combo, items } = comboData;
  const savings = combo.regular_total - combo.combo_price;
  const allInStock = items.every((it) => it.product.stock >= it.quantity);

  const handleOrder = async () => {
    if (!allInStock) { toast('কিছু প্রোডাক্ট স্টকে নেই', 'error'); return; }

    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user?.id;

    const orderItems = items.map((it) => ({
      product_id: it.product.id,
      product_name: it.product.name_bn,
      quantity: it.quantity,
      unit_price: combo.combo_price / items.reduce((s, i) => s + i.quantity, 0),
      total_price: (combo.combo_price / items.reduce((s, i) => s + i.quantity, 0)) * it.quantity,
      image: it.product.image,
      is_combo: true,
      combo_id: combo.id,
    }));

    // Add items to cart
    items.forEach((it) => {
      const cart = JSON.parse(localStorage.getItem('gazi_cart') || '[]');
      cart.push({
        product_id: it.product.id,
        name: it.product.name_bn,
        slug: it.product.slug,
        image: it.product.image,
        quantity: it.quantity,
        unit_price: combo.combo_price / items.reduce((s, i) => s + i.quantity, 0),
        is_combo: true,
        combo_id: combo.id,
        combo_name: combo.name_bn,
      });
      localStorage.setItem('gazi_cart', JSON.stringify(cart));
    });

    toast('কম্বো কার্টে যোগ করা হয়েছে');
    window.location.href = '/cart';
  };

  return (
    <div className="container-custom py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "Product",
        name: combo.name_bn, image: combo.images, description: combo.description_bn || combo.name_bn,
        brand: { "@type": "Brand", name: "SEED BARI" },
        offers: { "@type": "Offer", priceCurrency: "BDT", price: combo.combo_price, availability: allInStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
      })}} />

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          {combo.images?.[0] && <img src={combo.images[0]} alt={combo.name_bn} className="w-full rounded-2xl object-cover" />}
          {combo.images?.length > 1 && (
            <div className="mt-2 flex gap-2">
              {combo.images.slice(1).map((img, idx) => <img key={idx} src={img} alt="" className="h-20 w-20 rounded-lg object-cover" />)}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold">{combo.name_bn}</h1>
          {combo.name_en && <p className="text-muted-foreground">{combo.name_en}</p>}
          {combo.description_bn && <p className="mt-3 text-sm text-muted-foreground">{combo.description_bn}</p>}

          <div className="mt-4 rounded-xl bg-secondary/20 p-4">
            <div className="flex items-center gap-3">
              <span className="text-lg text-muted-foreground line-through">৳{combo.regular_total}</span>
              <span className="text-3xl font-bold text-primary">৳{combo.combo_price}</span>
            </div>
            <p className="mt-1 text-sm text-green-600">সাশ্রয়: ৳{savings}</p>
          </div>

          <div className="mt-4">
            <h3 className="mb-2 font-semibold">অন্তর্ভুক্ত প্রোডাক্ট:</h3>
            <div className="space-y-2">
              {items.map((it, idx) => (
                <div key={idx} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                  {it.product.image && <img src={it.product.image} alt={it.product.name_bn} className="h-12 w-12 rounded-lg object-cover" />}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{it.product.name_bn}</p>
                    <p className="text-xs text-muted-foreground">পরিমাণ: {it.quantity} টি · স্টক: {it.product.stock}</p>
                  </div>
                  {it.product.stock >= it.quantity ? <Check className="h-4 w-4 text-green-600" /> : <X className="h-4 w-4 text-red-600" />}
                </div>
              ))}
            </div>
          </div>

          <button onClick={handleOrder} disabled={!allInStock} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            <ShoppingCart className="h-5 w-5" /> {allInStock ? 'কম্বো কার্টে যোগ করুন' : 'স্টকে নেই'}
          </button>
        </div>
      </div>
    </div>
  );
}
