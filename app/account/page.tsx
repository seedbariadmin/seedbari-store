'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatPrice } from '@/lib/data';
import type { Order, CustomerAddress } from '@/lib/supabase/types';
import { Package, MapPin, User, LogOut, LayoutDashboard, Plus, Edit, Trash2, Star, X, Check, Heart, RotateCcw, AlertCircle, Users } from 'lucide-react';
import { AddressSelector, formatAddressToString, type AddressValue } from '@/components/site/address-selector';
import { toast } from '@/components/site/toast-provider';
import { getWishlist, toggleWishlist, getEffectivePrice } from '@/lib/data';
import { addToCart } from '@/lib/cart';
import type { Product } from '@/lib/supabase/types';
import ReferralSection from '@/components/site/referral-section';

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'dashboard' | 'orders' | 'addresses' | 'wishlist' | 'profile' | 'referral'>('dashboard');
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddr, setEditingAddr] = useState<CustomerAddress | null>(null);
  const [referralEnabled, setReferralEnabled] = useState(false);

  const loadAddresses = useCallback(async (uid: string) => {
    const { data } = await supabase.from('customer_addresses').select('*').eq('user_id', uid).order('created_at', { ascending: false });
    setAddresses((data || []) as CustomerAddress[]);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) { router.push('/login'); return; }
      setUser(data.session.user);
      const [o, a] = await Promise.all([
        supabase.from('orders').select('*').eq('user_id', data.session.user.id).order('created_at', { ascending: false }),
        supabase.from('customer_addresses').select('*').eq('user_id', data.session.user.id).order('created_at', { ascending: false }),
      ]);
      setOrders((o.data || []) as Order[]);
      setAddresses((a.data || []) as CustomerAddress[]);
      getWishlist(data.session.user.id).then(setWishlist);
      supabase.from('referral_settings').select('enabled').eq('id', 1).maybeSingle().then(({ data: rs }) => {
        setReferralEnabled(rs?.enabled === true);
      });
      setLoading(false);
    });
  }, [router]);

  const handleLogout = async () => { await supabase.auth.signOut(); router.push('/'); };

  const handleSaveAddress = async (addrData: any) => {
    const isEditing = !!editingAddr;
    const payload = { ...addrData, user_id: user.id };
    if (isEditing) {
      const { error } = await supabase.from('customer_addresses').update(payload).eq('id', editingAddr!.id);
      if (error) { toast('আপডেট ব্যর্থ', 'error'); return; }
      toast('ঠিকানা আপডেট হয়েছে');
    } else {
      if (payload.is_default) {
        await supabase.from('customer_addresses').update({ is_default: false }).eq('user_id', user.id);
      }
      const { error } = await supabase.from('customer_addresses').insert(payload);
      if (error) { toast('যোগ করা ব্যর্থ', 'error'); return; }
      toast('ঠিকানা যোগ হয়েছে');
    }
    setShowAddrForm(false);
    setEditingAddr(null);
    loadAddresses(user.id);
  };

  const handleDeleteAddress = async (id: string) => {
    if (!confirm('ঠিকানা মুছতে চান?')) return;
    await supabase.from('customer_addresses').delete().eq('id', id);
    toast('ঠিকানা মুছে ফেলা হয়েছে');
    loadAddresses(user.id);
  };

  const handleSetDefault = async (id: string) => {
    await supabase.from('customer_addresses').update({ is_default: false }).eq('user_id', user.id);
    await supabase.from('customer_addresses').update({ is_default: true }).eq('id', id);
    loadAddresses(user.id);
  };

  const handleReorder = async (order: Order) => {
    const { data: items } = await supabase.from('order_items').select('*, products(*)').eq('order_id', order.id);
    if (!items || items.length === 0) { toast('অর্ডার আইটেম পাওয়া যায়নি', 'error'); return; }
    const cart = JSON.parse(localStorage.getItem('gazi_cart') || '[]');
    let added = 0; let skipped = 0;
    for (const item of items) {
      if (item.is_free_gift) continue;
      const p = item.products;
      if (!p || !p.is_active || p.stock <= 0) { skipped++; continue; }
      const currentPrice = getEffectivePrice(p);
      cart.push({ product_id: p.id, name: p.name_bn, slug: p.slug, image: p.image, unit_price: currentPrice, regular_price: p.regular_price, quantity: item.quantity, variant_id: item.variant_id, variant_name: item.variant_name });
      added++;
    }
    localStorage.setItem('gazi_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cart-updated'));
    if (added > 0) toast(`${added} টি পণ্য কার্টে যোগ করা হয়েছে${skipped > 0 ? `, ${skipped} টি স্টকে নেই` : ''}`);
    else toast('কোন পণ্য স্টকে নেই', 'error');
  };

  const handleMoveToCart = async (product: Product) => {
    const cart = JSON.parse(localStorage.getItem('gazi_cart') || '[]');
    cart.push({ product_id: product.id, name: product.name_bn, slug: product.slug, image: product.image, unit_price: getEffectivePrice(product), regular_price: product.regular_price, quantity: 1 });
    localStorage.setItem('gazi_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cart-updated'));
    await toggleWishlist(user.id, product.id);
    setWishlist(await getWishlist(user.id));
    toast('কার্টে যোগ করা হয়েছে');
  };

  const handleRemoveWishlist = async (productId: string) => {
    await toggleWishlist(user.id, productId);
    setWishlist(await getWishlist(user.id));
    toast('উইশলিস্ট থেকে সরানো হয়েছে');
  };

  if (loading) return <div className="container-custom py-12"><div className="h-64 animate-pulse rounded-2xl bg-secondary" /></div>;

  const totalSpend = orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + Number(o.grand_total), 0);

  return (
    <div className="container-custom py-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold sm:text-3xl">আমার অ্যাকাউন্ট</h1>
        <button onClick={handleLogout} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:bg-secondary">
          <LogOut className="h-4 w-4" /> লগআউট
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <aside className="lg:col-span-1">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium">{user?.user_metadata?.name || user?.email}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <nav className="space-y-1">
              {[
                { key: 'dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
                { key: 'orders', label: 'আমার অর্ডার', icon: Package },
                { key: 'addresses', label: 'ঠিকানা', icon: MapPin },
                { key: 'wishlist', label: 'উইশলিস্ট', icon: Heart },
                { key: 'profile', label: 'প্রোফাইল', icon: User },
                ...(referralEnabled ? [{ key: 'referral', label: 'রেফারেল', icon: Users }] : []),
              ].map((item) => (
                <button key={item.key} onClick={() => setTab(item.key as any)}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${tab === item.key ? 'bg-secondary font-medium text-primary' : 'text-muted-foreground hover:bg-secondary/50'}`}>
                  <item.icon className="h-4 w-4" /> {item.label}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        <div className="lg:col-span-3">
          {tab === 'dashboard' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-border bg-card p-5">
                  <p className="text-sm text-muted-foreground">মোট অর্ডার</p>
                  <p className="mt-1 text-2xl font-bold text-primary">{orders.length}</p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-5">
                  <p className="text-sm text-muted-foreground">মোট খরচ</p>
                  <p className="mt-1 text-2xl font-bold text-primary">{formatPrice(totalSpend)}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5">
                <h2 className="mb-3 font-bold">সাম্প্রতিক অর্ডার</h2>
                {orders.length === 0 ? <p className="text-sm text-muted-foreground">কোন অর্ডার নেই</p> : (
                  <div className="space-y-2">
                    {orders.slice(0, 5).map((o) => (
                      <div key={o.id} className="flex items-center justify-between rounded-lg bg-secondary/20 p-3 text-sm">
                        <div><p className="font-medium">{o.order_number}</p><p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString('bn-BD')}</p></div>
                        <div className="text-right"><p className="font-bold">{formatPrice(o.grand_total)}</p><p className="text-xs text-muted-foreground">{o.status}</p></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="mb-4 font-bold">আমার অর্ডার</h2>
              {orders.length === 0 ? <p className="text-sm text-muted-foreground">কোন অর্ডার নেই</p> : (
                <div className="space-y-3">
                  {orders.map((o) => (
                    <div key={o.id} className="rounded-xl border border-border p-4">
                      <div className="flex items-center justify-between">
                        <div><p className="font-medium">{o.order_number}</p><p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString('bn-BD')}</p></div>
                        <div className="text-right">
                          <p className="font-bold">{formatPrice(o.grand_total)}</p>
                          <span className={`text-xs ${o.status === 'delivered' ? 'text-green-600' : o.status === 'cancelled' ? 'text-destructive' : 'text-primary'}`}>{o.status}</span>
                          <button onClick={() => handleReorder(o)} className="mt-1 flex items-center gap-1 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20">
                            <RotateCcw className="h-3 w-3" /> আবার কিনুন
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-bold">সংরক্ষিত ঠিকানা</h2>
                <button onClick={() => { setEditingAddr(null); setShowAddrForm(true); }} className="flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4" /> নতুন ঠিকানা যোগ করুন
                </button>
              </div>
              {addresses.length === 0 && !showAddrForm ? (
                <p className="text-sm text-muted-foreground">কোন ঠিকানা সংরক্ষিত নেই। নতুন ঠিকানা যোগ করুন।</p>
              ) : (
                <div className="space-y-3">
                  {addresses.map((a) => (
                    <div key={a.id} className="rounded-xl border border-border p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{a.name}</p>
                            {a.is_default && <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">ডিফল্ট</span>}
                          </div>
                          <p className="text-sm text-muted-foreground">{a.phone}</p>
                          <p className="text-sm text-muted-foreground">{a.address}</p>
                        </div>
                        <div className="flex gap-1">
                          {!a.is_default && <button onClick={() => handleSetDefault(a.id)} className="rounded-lg p-1.5 hover:bg-secondary" title="ডিফল্ট করুন"><Star className="h-4 w-4" /></button>}
                          <button onClick={() => { setEditingAddr(a); setShowAddrForm(true); }} className="rounded-lg p-1.5 hover:bg-secondary" title="এডিট"><Edit className="h-4 w-4" /></button>
                          <button onClick={() => handleDeleteAddress(a.id)} className="rounded-lg p-1.5 text-destructive hover:bg-destructive/10" title="মুছুন"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {showAddrForm && (
                <AddressForm address={editingAddr} onSave={handleSaveAddress} onClose={() => { setShowAddrForm(false); setEditingAddr(null); }} />
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="mb-4 flex items-center gap-2 font-bold"><Heart className="h-5 w-5" /> উইশলিস্ট</h2>
              {wishlist.length === 0 ? (
                <p className="text-sm text-muted-foreground">উইশলিস্ট খালি</p>
              ) : (
                <div className="space-y-3">
                  {wishlist.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 rounded-xl border border-border p-3">
                      {p.image && <img src={p.image} alt={p.name_bn} className="h-14 w-14 rounded-lg object-cover" />}
                      <div className="flex-1">
                        <p className="font-medium">{p.name_bn}</p>
                        <p className="text-sm text-primary">{formatPrice(getEffectivePrice(p))}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => handleMoveToCart(p)} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">কার্টে যোগ করুন</button>
                        <button onClick={() => handleRemoveWishlist(p.id)} className="rounded-lg p-1.5 text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="mb-4 font-bold">প্রোফাইল</h2>
              <div className="space-y-3">
                <div><label className="text-sm text-muted-foreground">নাম</label><p className="font-medium">{user?.user_metadata?.name || '-'}</p></div>
                <div><label className="text-sm text-muted-foreground">ইমেইল</label><p className="font-medium">{user?.email}</p></div>
                <div><label className="text-sm text-muted-foreground">ফোন</label><p className="font-medium">{user?.user_metadata?.phone || '-'}</p></div>
              </div>
            </div>
          )}

          {tab === 'referral' && referralEnabled && user && (
            <ReferralSection userId={user.id} />
          )}
        </div>
      </div>
    </div>
  );
}

function AddressForm({ address, onSave, onClose }: { address: CustomerAddress | null; onSave: (data: any) => void; onClose: () => void }) {
  const [label, setLabel] = useState(address?.label || 'Home');
  const [name, setName] = useState(address?.name || '');
  const [phone, setPhone] = useState(address?.phone || '');
  const [isDefault, setIsDefault] = useState(address?.is_default || false);
  const [addrValue, setAddrValue] = useState<AddressValue>({
    division: '', district: '', thana: '', detail: '', postalCode: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !addrValue.division || !addrValue.district || !addrValue.thana || !addrValue.detail) {
      toast('সব প্রয়োজনীয় তথ্য পূরণ করুন', 'error'); return;
    }
    onSave({
      label, name, phone,
      address: formatAddressToString(addrValue),
      division: addrValue.division,
      district: addrValue.district,
      thana: addrValue.thana,
      postal_code: addrValue.postalCode || '',
      is_default: isDefault,
    });
  };

  return (
    <div className="mt-4 rounded-xl border-2 border-primary/20 bg-secondary/10 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">{address ? 'ঠিকানা এডিট করুন' : 'নতুন ঠিকানা যোগ করুন'}</h3>
        <button onClick={onClose}><X className="h-5 w-5" /></button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div><label className="mb-1 block text-sm font-medium">লেবেল</label>
            <select value={label} onChange={(e) => setLabel(e.target.value)} className="input-bangla">
              <option value="Home">Home</option><option value="Office">Office</option><option value="Other">Other</option>
            </select>
          </div>
          <div><label className="mb-1 block text-sm font-medium">নাম *</label><input value={name} onChange={(e) => setName(e.target.value)} className="input-bangla" required /></div>
          <div><label className="mb-1 block text-sm font-medium">ফোন *</label><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-bangla" required /></div>
        </div>
        <AddressSelector value={addrValue} onChange={setAddrValue} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="accent-primary" /> ডিফল্ট ঠিকানা হিসেবে সেট করুন</label>
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-xl bg-primary py-3 font-semibold text-primary-foreground hover:bg-primary/90">সেভ করুন</button>
          <button type="button" onClick={onClose} className="rounded-xl border border-border px-6 py-3 hover:bg-secondary">বাতিল</button>
        </div>
      </form>
    </div>
  );
}
