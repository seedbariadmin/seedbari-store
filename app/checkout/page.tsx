'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getDeliveryZones } from '@/lib/data';
import { getCart } from '@/lib/cart';
import { supabase } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/data';
import type { DeliveryZone, CustomerAddress } from '@/lib/supabase/types';
import { AddressSelector, formatAddressToString, type AddressValue } from '@/components/site/address-selector';
import { useLang } from '@/components/site/language-provider';
import { Check, Loader2, Lock, MapPin, Tag, X } from 'lucide-react';
import Link from 'next/link';

type CartItemWithDiscount = { product_id: string; name: string; slug: string; image: string; unit_price: number; regular_price: number; quantity: number };

export default function CheckoutPage() {
  const router = useRouter();
  const { t } = useLang();
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [cart, setCart] = useState<CartItemWithDiscount[]>([]);
  const [loading, setLoading] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddrId, setSelectedAddrId] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', zone_id: '', instructions: '' });
  const [addrValue, setAddrValue] = useState<AddressValue>({ division: '', district: '', thana: '', detail: '', postalCode: '' });

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    getDeliveryZones().then(setZones);
    setCart(getCart() as CartItemWithDiscount[]);
    const handler = () => setCart(getCart() as CartItemWithDiscount[]);
    window.addEventListener('cart-updated', handler);
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session?.user) {
        setUserId(data.session.user.id);
        const { data: addrs } = await supabase.from('customer_addresses').select('*').eq('user_id', data.session.user.id).order('is_default', { ascending: false });
        setSavedAddresses((addrs || []) as CustomerAddress[]);
      }
    });
    return () => window.removeEventListener('cart-updated', handler);
  }, []);

  const selectSavedAddress = (id: string) => {
    setSelectedAddrId(id);
    const addr = savedAddresses.find((a) => a.id === id);
    if (addr) {
      setForm({ ...form, name: addr.name, phone: addr.phone });
    }
  };

  const originalTotal = cart.reduce((sum, item) => sum + (item.regular_price || item.unit_price) * item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  const savingsTotal = originalTotal - subtotal;
  const discountPercent = originalTotal > 0 ? Math.round((savingsTotal / originalTotal) * 100) : 0;
  const selectedZone = zones.find((z) => z.id === form.zone_id);
  const deliveryCharge = selectedZone?.charge || 0;
  const couponDiscount = appliedCoupon ? (appliedCoupon.type === 'percentage' ? Math.min(subtotal * (appliedCoupon.value / 100), appliedCoupon.max_discount || Infinity) : appliedCoupon.value) : 0;
  const grandTotal = subtotal - couponDiscount + deliveryCharge;

  const applyCoupon = async () => {
    if (!couponCode) return;
    setCouponLoading(true); setCouponError('');
    const { data, error } = await supabase.from('coupons').select('*').eq('code', couponCode.toUpperCase()).eq('is_active', true).maybeSingle();
    if (error || !data) { setCouponError('কুপন পাওয়া যায়নি'); setAppliedCoupon(null); setCouponLoading(false); return; }
    if (data.min_order && subtotal < data.min_order) { setCouponError(`ন্যূনতম অর্ডার ৳${data.min_order}`); setAppliedCoupon(null); setCouponLoading(false); return; }
    if (data.usage_limit && data.usage_count >= data.usage_limit) { setCouponError('কুপন সীমা শেষ'); setAppliedCoupon(null); setCouponLoading(false); return; }
    if (data.start_date && new Date(data.start_date) > new Date()) { setCouponError('কুপন এখনও কার্যকর নয়'); setAppliedCoupon(null); setCouponLoading(false); return; }
    if (data.expiry_date && new Date(data.expiry_date) < new Date()) { setCouponError('কুপন মেয়াদোত্তীর্ণ'); setAppliedCoupon(null); setCouponLoading(false); return; }
    setAppliedCoupon(data); setCouponLoading(false);
  };

  const removeCoupon = () => { setAppliedCoupon(null); setCouponCode(''); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) { setError(t('নাম প্রয়োজন', 'Name is required')); return; }
    const phone = form.phone.replace(/[^0-9]/g, '');
    if (!/^01[0-9]{9}$/.test(phone)) { setError(t('সঠিক মোবাইল নম্বর দিন', 'Enter a valid phone number')); return; }
    if (!addrValue.division || !addrValue.district || !addrValue.thana || !addrValue.detail) { setError(t('সম্পূর্ণ ঠিকানা দিন', 'Enter full address')); return; }
    if (!form.zone_id) { setError(t('ডেলিভারি এলাকা নির্বাচন করুন', 'Select delivery area')); return; }
    if (cart.length === 0) { setError(t('কার্ট খালি', 'Cart is empty')); return; }

    setLoading(true);
    try {
      const fullAddress = formatAddressToString(addrValue);
      const items = cart.map((item) => ({ product_id: item.product_id, quantity: item.quantity }));

      const { data, error: rpcError } = await supabase.rpc('create_order', {
        p_customer_name: form.name.trim(),
        p_customer_phone: phone,
        p_delivery_address: fullAddress,
        p_delivery_zone_id: form.zone_id,
        p_special_instructions: form.instructions.trim(),
        p_order_source: 'website',
        p_user_id: userId,
        p_items: items,
        p_coupon_code: appliedCoupon?.code || null,
      });

      if (rpcError) throw rpcError;
      if (data?.error) { setError(data.error); return; }

      localStorage.removeItem('gazi_cart');
      window.dispatchEvent(new Event('cart-updated'));
      router.push(`/order-success?number=${data.order_number}`);
    } catch (err) {
      setError(t('অর্ডার করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'Order failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="container-custom py-12 text-center">
        <h1 className="text-2xl font-bold">{t('কার্ট খালি', 'Cart is empty')}</h1>
        <p className="mt-2 text-muted-foreground">{t('অর্ডার করতে প্রথমে কার্টে পণ্য যোগ করুন', 'Add items to cart first')}</p>
        <Link href="/all-products" className="mt-6 inline-block btn-primary">{t('শপিং করুন', 'Shop Now')}</Link>
      </div>
    );
  }

  return (
    <div className="container-custom py-6">
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">{t('চেকআউট', 'Checkout')}</h1>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {savedAddresses.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-4">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-medium"><MapPin className="h-4 w-4" /> {t('সংরক্ষিত ঠিকানা', 'Saved Addresses')}</h3>
              <div className="space-y-2">
                {savedAddresses.map((a) => (
                  <button key={a.id} type="button" onClick={() => selectSavedAddress(a.id)}
                    className={`flex w-full items-center justify-between rounded-lg border p-3 text-left text-sm ${selectedAddrId === a.id ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <div><p className="font-medium">{a.name} {a.is_default && <span className="text-xs text-primary">({t('ডিফল্ট', 'Default')})</span>}</p><p className="text-muted-foreground">{a.address}</p></div>
                    {selectedAddrId === a.id && <Check className="h-4 w-4 text-primary" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 text-lg font-bold">{t('ডেলিভারি তথ্য', 'Delivery Information')}</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="mb-1 block text-sm font-medium">{t('আপনার নাম', 'Your Name')} *</label><input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-bangla" required /></div>
                <div><label className="mb-1 block text-sm font-medium">{t('মোবাইল নম্বর', 'Phone Number')} *</label><input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-bangla" placeholder="01XXXXXXXXX" required /></div>
              </div>
              <AddressSelector value={addrValue} onChange={setAddrValue} lang={t('bn', 'en') as 'bn' | 'en'} />
              <div><label className="mb-1 block text-sm font-medium">{t('ডেলিভারি এলাকা', 'Delivery Area')} *</label>
                <select value={form.zone_id} onChange={(e) => setForm({ ...form, zone_id: e.target.value })} className="input-bangla" required>
                  <option value="">{t('এলাকা নির্বাচন করুন', 'Select area')}</option>
                  {zones.map((z) => <option key={z.id} value={z.id}>{z.zone_name} - {formatPrice(z.charge)} ({z.estimated_time})</option>)}
                </select>
              </div>
              <div><label className="mb-1 block text-sm font-medium">{t('বিশেষ নির্দেশনা', 'Special Instructions')} ({t('ঐচ্ছিক', 'optional')})</label>
                <textarea value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className="input-bangla min-h-[60px]" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 text-lg font-bold">{t('পেমেন্ট মেথড', 'Payment Method')}</h2>
            <div className="flex items-center gap-3 rounded-xl border-2 border-primary bg-primary/5 p-4">
              <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-primary"><div className="h-2.5 w-2.5 rounded-full bg-primary" /></div>
              <div><span className="font-medium">{t('ক্যাশ অন ডেলিভারি', 'Cash on Delivery')}</span><p className="text-sm text-muted-foreground">{t('পণ্য হাতে পেয়ে টাকা দিন', 'Pay when you receive')}</p></div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-32 rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 text-lg font-bold">{t('অর্ডার সারাংশ', 'Order Summary')}</h2>
            <div className="mb-4 space-y-3">
              {cart.map((item) => (
                <div key={item.product_id} className="flex gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-secondary/30">{item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" />}</div>
                  <div className="flex-1 text-sm"><p className="line-clamp-1 font-medium">{item.name}</p><p className="text-muted-foreground">{item.quantity} × {formatPrice(item.unit_price)}</p></div>
                  <span className="text-sm font-medium">{formatPrice(item.unit_price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2 border-t border-border pt-4 text-sm">
              {savingsTotal > 0 && (
                <>
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('সাধারণ মূল্য', 'Original Price')}</span><span className="text-muted-foreground line-through">{formatPrice(originalTotal)}</span></div>
                  <div className="flex justify-between"><span className="text-green-600">{t('ছাড়', 'Discount')} ({discountPercent}%)</span><span className="font-medium text-green-600">-{formatPrice(savingsTotal)}</span></div>
                </>
              )}
              <div className="flex justify-between"><span className="text-muted-foreground">{t('সাবটোটাল', 'Subtotal')}</span><span>{formatPrice(subtotal)}</span></div>
              {appliedCoupon && (
                <div className="flex justify-between"><span className="text-green-600">{t('কুপন ছাড়', 'Coupon')} ({appliedCoupon.code})</span><span className="font-medium text-green-600">-{formatPrice(couponDiscount)}</span></div>
              )}
              <div className="flex justify-between"><span className="text-muted-foreground">{t('ডেলিভারি চার্জ', 'Delivery Charge')}</span><span>{form.zone_id ? formatPrice(deliveryCharge) : '—'}</span></div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold"><span>{t('মোট', 'Total')}</span><span className="text-primary">{formatPrice(grandTotal)}</span></div>
            </div>
            {/* Coupon Input */}
            <div className="mt-4 border-t border-border pt-4">
              {appliedCoupon ? (
                <div className="flex items-center justify-between rounded-lg bg-green-50 p-3 text-sm">
                  <span className="flex items-center gap-1.5 text-green-700"><Tag className="h-4 w-4" /> {appliedCoupon.code} প্রয়োগ করা হয়েছে</span>
                  <button type="button" onClick={removeCoupon} className="text-destructive"><X className="h-4 w-4" /></button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder={t('কুপন কোড', 'Coupon Code')} className="input-bangla" />
                  <button type="button" onClick={applyCoupon} disabled={couponLoading} className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-secondary disabled:opacity-50">{couponLoading ? '...' : t('প্রয়োগ', 'Apply')}</button>
                </div>
              )}
              {couponError && <p className="mt-1 text-xs text-destructive">{couponError}</p>}
            </div>

            {error && <p className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
            <button type="submit" disabled={loading} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50">
              {loading ? <><Loader2 className="h-5 w-5 animate-spin" /> {t('অর্ডার হচ্ছে...', 'Ordering...')}</> : <><Check className="h-5 w-5" /> {t('অর্ডার কনফার্ম করুন', 'Confirm Order')}</>}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1 text-xs text-muted-foreground"><Lock className="h-3 w-3" /> {t('আপনার তথ্য সুরক্ষিত', 'Your information is secure')}</p>
          </div>
        </div>
      </form>
    </div>
  );
}
