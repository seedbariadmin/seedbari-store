'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Plus, Edit, Trash2, X, Search, Package } from 'lucide-react';
import { toast } from '@/components/site/toast-provider';

export default function AdminComboPacksPage() {
  const [combos, setCombos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  useEffect(() => { loadCombos(); }, []);

  const loadCombos = async () => {
    const { data } = await supabase.from('combo_packs').select('*').order('display_order');
    setCombos(data || []);
    setLoading(false);
  };

  const handleSave = async (formData: any) => {
    const { items, ...payload } = formData;
    let comboId = editing?.id;

    if (editing) {
      const { error } = await supabase.from('combo_packs').update(payload).eq('id', editing.id);
      if (error) { toast('আপডেট ব্যর্থ', 'error'); return; }
      await supabase.from('combo_items').delete().eq('combo_id', editing.id);
    } else {
      const { data: newCombo, error } = await supabase.from('combo_packs').insert(payload).select('id').single();
      if (error) { toast('যোগ করা ব্যর্থ', 'error'); return; }
      comboId = newCombo?.id;
    }

    if (comboId && items?.length > 0) {
      await supabase.from('combo_items').insert(items.map((it: any) => ({ combo_id: comboId, product_id: it.product_id, quantity: it.quantity })));
    }

    toast(editing ? 'কম্বো আপডেট হয়েছে' : 'কম্বো তৈরি হয়েছে');
    setShowForm(false);
    setEditing(null);
    loadCombos();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('মুছতে চান?')) return;
    await supabase.from('combo_packs').delete().eq('id', id);
    toast('কম্বো মুছে ফেলা হয়েছে');
    loadCombos();
  };

  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-secondary" />;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">কম্বো প্যাক</h1>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-semibold text-primary-foreground hover:bg-primary/90">
          <Plus className="h-5 w-5" /> নতুন কম্বো
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {combos.map((c) => (
          <div key={c.id} className="rounded-2xl border border-border bg-card p-4">
            {c.images?.[0] && <img src={c.images[0]} alt={c.name_bn} className="mb-3 h-32 w-full rounded-lg object-cover" />}
            <p className="font-bold">{c.name_bn}</p>
            <p className="text-sm text-muted-foreground">{c.name_en}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-sm text-muted-foreground line-through">৳{c.regular_total}</span>
              <span className="text-lg font-bold text-primary">৳{c.combo_price}</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-xs ${c.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{c.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</span>
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={() => { setEditing(c); setShowForm(true); }} className="rounded-lg p-2 hover:bg-secondary"><Edit className="h-4 w-4" /></button>
              <button onClick={() => handleDelete(c.id)} className="rounded-lg p-2 text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        {combos.length === 0 && <p className="col-span-full p-8 text-center text-muted-foreground">কোন কম্বো প্যাক নেই</p>}
      </div>

      {showForm && <ComboForm combo={editing} onSave={handleSave} onClose={() => { setShowForm(false); setEditing(null); }} />}
    </div>
  );
}

function ComboForm({ combo, onSave, onClose }: { combo: any; onSave: (data: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    name_bn: combo?.name_bn || '',
    name_en: combo?.name_en || '',
    slug: combo?.slug || '',
    description_bn: combo?.description_bn || '',
    description_en: combo?.description_en || '',
    regular_total: combo?.regular_total || 0,
    combo_price: combo?.combo_price || 0,
    is_active: combo?.is_active ?? true,
    seo_title: combo?.seo_title || '',
    meta_description: combo?.meta_description || '',
    og_image: combo?.og_image || '',
    display_order: combo?.display_order || 0,
  });
  const [images, setImages] = useState<string[]>(combo?.images || []);
  const [items, setItems] = useState<{ product_id: string; quantity: number; name?: string }[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [imageInput, setImageInput] = useState('');

  useEffect(() => {
    supabase.from('products').select('id, name_bn, name_en').eq('is_active', true).eq('is_ads_only', false).order('name_bn').then(({ data }) => setAllProducts(data || []));
    if (combo?.id) {
      supabase.from('combo_items').select('*, products(name_bn, name_en)').eq('combo_id', combo.id).then(({ data }) => {
        setItems((data || []).map((it: any) => ({ product_id: it.product_id, quantity: it.quantity, name: it.products?.name_bn || it.products?.name_en })));
      });
    }
  }, [combo]);

  const addProduct = (p: any) => {
    if (items.find((it) => it.product_id === p.id)) return;
    setItems([...items, { product_id: p.id, quantity: 1, name: p.name_bn || p.name_en }]);
    setSearch('');
  };

  const updateQty = (idx: number, qty: number) => setItems(items.map((it, i) => i === idx ? { ...it, quantity: Math.max(1, qty) } : it));
  const removeItem = (idx: number) => setItems(items.filter((_, i) => i !== idx));

  const addImage = () => { if (imageInput) { setImages([...images, imageInput]); setImageInput(''); } };
  const removeImage = (idx: number) => setImages(images.filter((_, i) => i !== idx));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = form.slug || form.name_en?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || form.name_bn;
    onSave({ ...form, slug, regular_total: Number(form.regular_total), combo_price: Number(form.combo_price), display_order: Number(form.display_order), images, items });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-background p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">{combo ? 'কম্বো এডিট' : 'নতুন কম্বো'}</h3>
          <button onClick={onClose}><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="mb-1 block text-sm font-medium">নাম (বাংলা) *</label><input value={form.name_bn} onChange={(e) => setForm({ ...form, name_bn: e.target.value })} className="input-bangla" required /></div>
            <div><label className="mb-1 block text-sm font-medium">Name (English)</label><input value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} className="input-bangla" /></div>
          </div>
          <div><label className="mb-1 block text-sm font-medium">Slug</label><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="input-bangla" placeholder="auto-generated" /></div>
          <div><label className="mb-1 block text-sm font-medium">বর্ণনা (বাংলা)</label><textarea value={form.description_bn} onChange={(e) => setForm({ ...form, description_bn: e.target.value })} className="input-bangla min-h-[60px]" /></div>

          {/* Images */}
          <div>
            <label className="mb-1 block text-sm font-medium">ছবি (URL)</label>
            <div className="flex gap-2"><input value={imageInput} onChange={(e) => setImageInput(e.target.value)} className="input-bangla" placeholder="Image URL" /><button type="button" onClick={addImage} className="rounded-lg bg-secondary px-3"><Plus className="h-4 w-4" /></button></div>
            <div className="mt-2 flex flex-wrap gap-2">{images.map((img, idx) => (<div key={idx} className="relative"><img src={img} alt="" className="h-16 w-16 rounded-lg object-cover" /><button type="button" onClick={() => removeImage(idx)} className="absolute -right-1 -top-1 rounded-full bg-destructive p-0.5 text-destructive-foreground"><X className="h-3 w-3" /></button></div>))}</div>
          </div>

          {/* Included Products */}
          <div className="rounded-xl bg-secondary/20 p-4">
            <h4 className="mb-2 font-semibold">অন্তর্ভুক্ত প্রোডাক্ট</h4>
            <div className="space-y-2">
              {items.map((it, idx) => (
                <div key={idx} className="flex items-center gap-2 rounded-lg bg-background p-2">
                  <span className="flex-1 text-sm">{it.name}</span>
                  <input type="number" value={it.quantity} onChange={(e) => updateQty(idx, Number(e.target.value))} className="w-16 rounded-lg border border-border px-2 py-1 text-sm" min={1} />
                  <button type="button" onClick={() => removeItem(idx)} className="text-destructive"><X className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
            <div className="mt-2">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="প্রোডাক্ট খুঁজুন..." className="input-bangla pl-8" />
              </div>
              {search && (
                <div className="mt-1 max-h-32 overflow-y-auto rounded-lg border border-border">
                  {allProducts.filter((p) => p.name_bn?.toLowerCase().includes(search.toLowerCase()) && !items.find((it) => it.product_id === p.id)).slice(0, 10).map((p) => (
                    <button key={p.id} type="button" onClick={() => addProduct(p)} className="block w-full border-b border-border/50 px-3 py-2 text-left text-sm hover:bg-secondary">{p.name_bn}</button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="mb-1 block text-sm font-medium">সাধারণ মূল্য</label><input type="number" value={form.regular_total} onChange={(e) => setForm({ ...form, regular_total: Number(e.target.value) })} className="input-bangla" /></div>
            <div><label className="mb-1 block text-sm font-medium">কম্বো মূল্য</label><input type="number" value={form.combo_price} onChange={(e) => setForm({ ...form, combo_price: Number(e.target.value) })} className="input-bangla" /></div>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> সক্রিয়</label>
          </div>

          {/* SEO */}
          <div className="rounded-xl bg-secondary/20 p-4">
            <h4 className="mb-2 font-semibold">SEO সেটিংস</h4>
            <div className="space-y-2">
              <input value={form.seo_title} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} className="input-bangla" placeholder="SEO Title" />
              <textarea value={form.meta_description} onChange={(e) => setForm({ ...form, meta_description: e.target.value })} className="input-bangla min-h-[50px]" placeholder="Meta Description" />
              <input value={form.og_image} onChange={(e) => setForm({ ...form, og_image: e.target.value })} className="input-bangla" placeholder="OG Image URL" />
            </div>
          </div>

          <div className="flex gap-2">
            <button type="submit" className="flex-1 rounded-xl bg-primary py-3 font-semibold text-primary-foreground hover:bg-primary/90">{combo ? 'আপডেট' : 'তৈরি করুন'}</button>
            <button type="button" onClick={onClose} className="rounded-xl border border-border px-6 hover:bg-secondary">বাতিল</button>
          </div>
        </form>
      </div>
    </div>
  );
}
