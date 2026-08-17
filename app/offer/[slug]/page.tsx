'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { getProductBySlug, getLandingPageBySlug, getBundleOffers, getDeliveryZones, formatPrice, trackLandingPageView } from '@/lib/data';
import { supabase } from '@/lib/supabase/client';
import type { Product, LandingPage, BundleOffer, DeliveryZone, QuantityOffer } from '@/lib/supabase/types';
import { Check, Truck, ShieldCheck, Star, ChevronDown, ChevronLeft, ChevronRight, Loader2, Zap, Package } from 'lucide-react';
import { AddressSelector, formatAddressToString, type AddressValue } from '@/components/site/address-selector';
import { PromotionalPopup } from '@/components/site/promotional-popup';

export default function OfferLandingPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [landing, setLanding] = useState<LandingPage | null>(null);
  const [bundles, setBundles] = useState<BundleOffer[]>([]);
  const [quantityOffers, setQuantityOffers] = useState<QuantityOffer[]>([]);
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBundle, setSelectedBundle] = useState<BundleOffer | null>(null);
  const [selectedQtyOffer, setSelectedQtyOffer] = useState<QuantityOffer | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [form, setForm] = useState({ name: '', phone: '', zone_id: '', instructions: '' });
  const [addrValue, setAddrValue] = useState<AddressValue>({ division: '', district: '', thana: '', detail: '', postalCode: '' });

  const isPreview = searchParams.get('preview') === '1';

  const utm = useMemo(() => ({
    source: searchParams.get('utm_source') || '',
    medium: searchParams.get('utm_medium') || '',
    campaign: searchParams.get('utm_campaign') || '',
    content: searchParams.get('utm_content') || '',
    term: searchParams.get('utm_term') || '',
    fbclid: searchParams.get('fbclid') || '',
    gclid: searchParams.get('gclid') || '',
  }), [searchParams]);

  useEffect(() => {
    (async () => {
      let includeAll = false;
      if (isPreview) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          const { data: adminCheck } = await supabase.rpc('is_admin');
          includeAll = !!adminCheck;
        }
      }
      const result = await getLandingPageBySlug(slug, includeAll);
      if (result.landing && result.product) {
        setLanding(result.landing);
        setProduct(result.product);
        trackLandingPageView(result.landing.id, utm);
        const [bo, rv, fq, qo] = await Promise.all([
          getBundleOffers(result.product.id),
          supabase.from('landing_reviews').select('*').eq('landing_page_id', result.landing.id).eq('is_active', true).order('display_order'),
          supabase.from('landing_faqs').select('*').eq('landing_page_id', result.landing.id).eq('is_active', true).order('display_order'),
          supabase.from('quantity_offers').select('*').eq('landing_page_id', result.landing.id).eq('is_active', true).order('display_order'),
        ]);
        setBundles(bo);
        setReviews(rv.data || []);
        setFaqs(fq.data || []);
        setQuantityOffers((qo.data || []) as QuantityOffer[]);
        const defaultQo = (qo.data || []).find((q) => q.is_default_selected) || (qo.data || [])[0];
        if (defaultQo) {
          setSelectedQtyOffer(defaultQo as QuantityOffer);
        } else {
          const defaultBundle = bo.find((b) => b.is_default_selected) || bo[0];
          if (defaultBundle) setSelectedBundle(defaultBundle);
        }
      } else {
        const p = await getProductBySlug(slug);
        if (p) {
          setProduct(p);
          const { data: lp } = await supabase.from('landing_pages').select('*').eq('product_id', p.id).in('status', ['active']).maybeSingle();
          if (lp) {
            setLanding(lp as LandingPage);
            trackLandingPageView(lp.id, utm);
            const bo = await getBundleOffers(p.id);
            setBundles(bo);
            const { data: qoData } = await supabase.from('quantity_offers').select('*').eq('landing_page_id', lp.id).eq('is_active', true).order('display_order');
            setQuantityOffers((qoData || []) as QuantityOffer[]);
            const defaultQo = (qoData || []).find((q) => q.is_default_selected) || (qoData || [])[0];
            if (defaultQo) {
              setSelectedQtyOffer(defaultQo as QuantityOffer);
            } else {
              const defaultBundle = bo.find((b) => b.is_default_selected) || bo[0];
              if (defaultBundle) setSelectedBundle(defaultBundle);
            }
          }
        }
      }
      setLoading(false);
    })();
    getDeliveryZones().then(setZones);
  }, [slug]);

  if (loading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!product || !landing) {
    return <div className="container-custom py-12 text-center"><h1 className="text-2xl font-bold">অফার পাওয়া যায়নি</h1><a href="/all-products" className="mt-4 inline-block text-primary hover:underline">সকল প্রোডাক্ট দেখুন</a></div>;
  }

  const images = landing.images && landing.images.length > 0 ? landing.images : (product.image ? [product.image] : []);
  const selectedZone = zones.find((z) => z.id === form.zone_id);
  const offerPrice = selectedQtyOffer?.offer_price || selectedBundle?.bundle_price || landing.offer_price || product.regular_price;
  const comparePrice = selectedQtyOffer
    ? (selectedQtyOffer.compare_price || Number(product.regular_price) * selectedQtyOffer.quantity)
    : (selectedBundle?.compare_price || landing.compare_price || Number(product.regular_price) || 0);
  const deliveryCharge = selectedQtyOffer ? (selectedQtyOffer.free_delivery ? 0 : (selectedQtyOffer.custom_delivery_charge !== null && selectedQtyOffer.custom_delivery_charge !== undefined ? Number(selectedQtyOffer.custom_delivery_charge) : selectedZone?.charge) || 0) : (selectedBundle?.free_delivery ? 0 : (selectedBundle?.custom_delivery_charge !== null && selectedBundle?.custom_delivery_charge !== undefined ? Number(selectedBundle.custom_delivery_charge) : selectedZone?.charge) || 0);
  const grandTotal = offerPrice + deliveryCharge;
  const savings = comparePrice > offerPrice ? comparePrice - offerPrice : 0;
  const discountPercent = comparePrice > 0 ? Math.round((savings / comparePrice) * 100) : 0;

  const nextImage = () => setActiveImage((prev) => (prev + 1) % images.length);
  const prevImage = () => setActiveImage((prev) => (prev - 1 + images.length) % images.length);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.phone || !form.zone_id) { setError('সব প্রয়োজনীয় তথ্য পূরণ করুন'); return; }
    if (!addrValue.division || !addrValue.district || !addrValue.thana || !addrValue.detail) { setError('সম্পূর্ণ ঠিকানা দিন'); return; }
    if (!selectedQtyOffer && !selectedBundle) { setError('একটি অফার নির্বাচন করুন'); return; }
    const phone = form.phone.replace(/[^0-9]/g, '');
    if (!/^01[0-9]{9}$/.test(phone)) { setError('সঠিক মোবাইল নম্বর দিন'); return; }
    setSubmitting(true);
    try {
      const items = selectedQtyOffer
        ? [{ quantity_offer_id: selectedQtyOffer.id, quantity: 1 }]
        : [{ bundle_id: selectedBundle!.id, quantity: 1 }];
      const fullAddress = formatAddressToString(addrValue);
      const { data, error: rpcError } = await supabase.rpc('create_order', {
        p_customer_name: form.name.trim(), p_customer_phone: phone,
        p_delivery_address: fullAddress, p_delivery_zone_id: form.zone_id,
        p_special_instructions: form.instructions.trim(),
        p_order_source: utm.source === 'instagram' ? 'instagram' : (utm.source ? utm.source : 'ads'),
        p_items: items, p_utm_source: utm.source, p_utm_medium: utm.medium,
        p_utm_campaign: utm.campaign, p_utm_content: utm.content, p_utm_term: utm.term,
        p_fbclid: utm.fbclid, p_gclid: utm.gclid,
      });
      if (rpcError) { console.error('Order RPC error:', rpcError); throw rpcError; }
      if (data?.error) { setError(data.error); return; }
      window.location.href = `/order-success?number=${data.order_number}`;
    } catch (err: any) { console.error('Order submission error:', err); setError('অর্ডার করতে সমস্যা হয়েছে: ' + (err?.message || 'আবার চেষ্টা করুন')); }
    finally { setSubmitting(false); }
  };

  const faqItems = faqs.length > 0 ? faqs : (landing.faq && landing.faq.length > 0 ? landing.faq : [
    { q: 'পণ্যটি কি অরিজিনাল?', a: 'হ্যাঁ, আমাদের সকল পণ্য ১০০% অরিজিনাল।' },
    { q: 'ডেলিভারি কত দিনে পাব?', a: 'ঢাকার ভিতরে ১-২ দিন, ঢাকার বাইরে ২-৫ দিন।' },
    { q: 'পেমেন্ট কিভাবে করব?', a: 'ক্যাশ অন ডেলিভারি। পণ্য হাতে পেয়ে টাকা দিন।' },
  ]);

  const hasFeatures = landing.features && landing.features.length > 0;
  const hasBenefits = landing.benefits && landing.benefits.length > 0;
  const hasDescription = (landing.description || product.description) && (landing.description || product.description).trim();
  const hasGrowingGuide = landing.growing_guide && landing.growing_guide.trim();
  const hasTrustText = landing.trust_text && landing.trust_text.trim();
  const hasCodText = landing.cod_text && landing.cod_text.trim();
  const hasDeliveryText = landing.delivery_text && landing.delivery_text.trim();

  return (
    <div className="bg-background pb-20 lg:pb-0">
      <header className="border-b border-border bg-background">
        <div className="container-custom flex items-center justify-between py-3">
          <a href="/" className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"><span className="text-sm font-bold">S</span></div><span className="font-bold text-primary">SEED BARI</span></a>
          <a href="/all-products" className="text-sm text-muted-foreground hover:text-primary">সকল প্রোডাক্ট</a>
        </div>
      </header>

      {isPreview && (
        <div className="bg-amber-500 text-center text-xs font-semibold text-white py-1.5">
          প্রিভিউ মোড — শুধু এডমিন দেখতে পারবেন। পেজটি এখনো প্রকাশিত হয়নি।
        </div>
      )}

      {/* MAIN TWO-COLUMN AREA */}
      <section className="container-custom py-4 lg:py-6">
        <div className="grid gap-6 lg:grid-cols-[45%_55%]">
          {/* LEFT: Image Gallery */}
          <div className="lg:sticky lg:top-4 lg:self-start">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-secondary/30">
              {images.length > 0 ? (
                <img src={images[activeImage] || images[0]} alt={landing.title || product.name_bn} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-6xl">🌱</div>
              )}
              {comparePrice > offerPrice && (
                <span className="absolute left-3 top-3 rounded-full bg-destructive px-3 py-1 text-sm font-bold text-destructive-foreground">-{discountPercent}%</span>
              )}
              {images.length > 1 && (
                <>
                  <button onClick={prevImage} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow hover:bg-background"><ChevronLeft className="h-5 w-5" /></button>
                  <button onClick={nextImage} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow hover:bg-background"><ChevronRight className="h-5 w-5" /></button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
                {images.map((img, idx) => (
                  <button key={idx} onClick={() => setActiveImage(idx)} className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${activeImage === idx ? 'border-primary' : 'border-border'}`}>
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            {landing.video_url && <div className="mt-3"><video src={landing.video_url} controls className="w-full rounded-xl" /></div>}
          </div>

          {/* RIGHT: Product Info + Quantity + Order Form */}
          <div className="space-y-4">
            {landing.offer_badge && <span className="inline-block rounded-full bg-destructive px-3 py-1 text-xs font-bold text-destructive-foreground">{landing.offer_badge}</span>}
            <h1 className="text-xl font-bold sm:text-2xl lg:text-3xl">{landing.title || product.name_bn}</h1>
            {landing.subtitle && <p className="text-muted-foreground">{landing.subtitle}</p>}

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary">{formatPrice(offerPrice)}</span>
              {comparePrice > offerPrice && <span className="text-lg text-muted-foreground line-through">{formatPrice(comparePrice)}</span>}
            </div>
            {savings > 0 && (
              <p className="text-sm font-medium text-green-600">
                {landing.discount_label || `Save ${formatPrice(savings)} (${discountPercent}% OFF)`}
              </p>
            )}

            {/* Short Description */}
            {product.short_description && <p className="text-muted-foreground">{product.short_description}</p>}

            {/* Benefits */}
            {hasBenefits && (
              <ul className="space-y-2">
                {landing.benefits.map((b, idx) => <li key={idx} className="flex items-start gap-2 text-sm"><Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />{b}</li>)}
              </ul>
            )}

            {/* Features */}
            {hasFeatures && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {landing.features.map((f, idx) => <div key={idx} className="flex items-center gap-2 rounded-lg bg-secondary/20 p-3 text-sm"><Check className="h-4 w-4 flex-shrink-0 text-primary" />{f}</div>)}
              </div>
            )}

            {/* Trust / Delivery */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="flex items-center gap-2 rounded-lg bg-secondary/30 p-2 text-sm"><Truck className="h-5 w-5 flex-shrink-0 text-primary" /> সারাদেশে ডেলিভারি</div>
              <div className="flex items-center gap-2 rounded-lg bg-secondary/30 p-2 text-sm"><ShieldCheck className="h-5 w-5 flex-shrink-0 text-primary" /> ক্যাশ অন ডেলিভারি</div>
            </div>

            {/* Quantity Offers */}
            {quantityOffers.length > 0 && (
              <div>
                <h2 className="mb-3 text-lg font-bold">কতটি প্যাকেট অর্ডার করতে চান?</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {quantityOffers.map((qo) => {
                    const qoCompare = qo.compare_price || Number(product.regular_price) * qo.quantity;
                    const qoSavings = qoCompare > qo.offer_price ? qoCompare - qo.offer_price : 0;
                    const qoPercent = qoCompare > 0 ? Math.round((qoSavings / qoCompare) * 100) : 0;
                    return (
                      <button key={qo.id} onClick={() => { setSelectedQtyOffer(qo); setSelectedBundle(null); }} className={`relative rounded-2xl border-2 p-3 text-left transition-all ${selectedQtyOffer?.id === qo.id ? 'border-primary bg-primary/5 shadow-md' : 'border-border bg-card hover:border-primary/30'}`}>
                        {qo.badge && <span className="absolute -top-2 left-2 rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-destructive-foreground">{qo.badge}</span>}
                        <div className="flex items-center gap-2">
                          <div className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${selectedQtyOffer?.id === qo.id ? 'border-primary' : 'border-muted-foreground/30'}`}>{selectedQtyOffer?.id === qo.id && <div className="h-2.5 w-2.5 rounded-full bg-primary" />}</div>
                          <span className="font-semibold">{qo.quantity}টি</span>
                        </div>
                        <div className="mt-2 text-xl font-bold text-primary">{formatPrice(qo.offer_price)}</div>
                        {qoCompare > qo.offer_price && <div className="text-xs text-muted-foreground line-through">{formatPrice(qoCompare)}</div>}
                        {qoSavings > 0 && <p className="mt-0.5 text-xs font-medium text-green-600">সাশ্রয় {formatPrice(qoSavings)} ({qoPercent}% OFF)</p>}
                        {qo.free_delivery && <p className="mt-0.5 text-xs font-medium text-primary">ফ্রি ডেলিভারি</p>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bundle Offers (fallback) */}
            {quantityOffers.length === 0 && bundles.length > 0 && (
              <div>
                <h2 className="mb-3 text-lg font-bold">আপনার প্যাকেজ নির্বাচন করুন</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {bundles.map((bundle) => {
                    const bCompare = Number(bundle.compare_price) || 0;
                    const bSavings = bCompare > bundle.bundle_price ? bCompare - bundle.bundle_price : 0;
                    return (
                      <button key={bundle.id} onClick={() => { setSelectedBundle(bundle); setSelectedQtyOffer(null); }} className={`relative rounded-2xl border-2 p-3 text-left transition-all ${selectedBundle?.id === bundle.id ? 'border-primary bg-primary/5 shadow-md' : 'border-border bg-card hover:border-primary/30'}`}>
                        {bundle.badge && <span className="absolute -top-2 left-3 rounded-full bg-destructive px-2 py-0.5 text-xs font-bold text-destructive-foreground">{bundle.badge}</span>}
                        <div className="flex items-center gap-2">
                          <div className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${selectedBundle?.id === bundle.id ? 'border-primary' : 'border-muted-foreground/30'}`}>{selectedBundle?.id === bundle.id && <div className="h-2.5 w-2.5 rounded-full bg-primary" />}</div>
                          <span className="font-semibold">{bundle.bundle_name}</span>
                        </div>
                        <div className="mt-2 text-xl font-bold text-primary">{formatPrice(bundle.bundle_price)}</div>
                        {bundle.compare_price && bundle.compare_price > bundle.bundle_price && <div className="text-xs text-muted-foreground line-through">{formatPrice(bundle.compare_price)}</div>}
                        {bSavings > 0 && (() => { const bPercent = Math.round((bSavings / bCompare) * 100); return <p className="mt-0.5 text-xs font-medium text-green-600">সাশ্রয় {formatPrice(bSavings)} ({bPercent}% OFF)</p>; })()}
                        {bundle.free_delivery && <p className="mt-0.5 text-xs font-medium text-primary">ফ্রি ডেলিভারি</p>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* DIRECT ORDER FORM */}
            <div id="order-form" className="rounded-2xl border-2 border-primary/20 bg-card p-5">
              <h2 className="mb-4 text-lg font-bold">অর্ডার করতে নিচের ফর্মটি পূরণ করুন</h2>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div><label className="mb-1 block text-sm font-medium">আপনার নাম *</label><input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-bangla" placeholder="আপনার নাম" required /></div>
                <div><label className="mb-1 block text-sm font-medium">মোবাইল নম্বর *</label><input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-bangla" placeholder="01XXXXXXXXX" required /></div>
                <div><label className="mb-1 block text-sm font-medium">ডেলিভারি এলাকা *</label><select value={form.zone_id} onChange={(e) => setForm({ ...form, zone_id: e.target.value })} className="input-bangla" required><option value="">এলাকা নির্বাচন করুন</option>{zones.map((z) => <option key={z.id} value={z.id}>{z.zone_name} - {formatPrice(z.charge)}</option>)}</select></div>
                <div><label className="mb-1 block text-sm font-medium">সম্পূর্ণ ঠিকানা *</label>
                  <AddressSelector value={addrValue} onChange={setAddrValue} />
                </div>
                <div><label className="mb-1 block text-sm font-medium">বিশেষ নির্দেশনা (ঐচ্ছিক)</label><input type="text" value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className="input-bangla" /></div>

                {/* Live Order Summary */}
                <div className="rounded-xl bg-secondary/30 p-4 text-sm">
                  {selectedQtyOffer && (
                    <>
                      <div className="mb-1 flex justify-between"><span className="text-muted-foreground">পরিমাণ</span><span className="font-medium">{selectedQtyOffer.quantity}টি</span></div>
                      {comparePrice > offerPrice && <div className="mb-1 flex justify-between"><span className="text-muted-foreground">সাধারণ মূল্য</span><span className="text-muted-foreground line-through">{formatPrice(comparePrice)}</span></div>}
                      {savings > 0 && <div className="mb-1 flex justify-between"><span className="text-green-600">সাশ্রয়</span><span className="font-medium text-green-600">-{formatPrice(savings)}</span></div>}
                      <div className="mb-1 flex justify-between"><span className="text-muted-foreground">অফার মূল্য</span><span className="font-medium">{formatPrice(offerPrice)}</span></div>
                    </>
                  )}
                  {selectedBundle && !selectedQtyOffer && (
                    <>
                      <div className="mb-1 flex justify-between"><span className="text-muted-foreground">{selectedBundle.bundle_name}</span><span className="font-medium">{formatPrice(selectedBundle.bundle_price)}</span></div>
                      {savings > 0 && <div className="mb-1 flex justify-between"><span className="text-green-600">সাশ্রয়</span><span className="font-medium text-green-600">-{formatPrice(savings)}</span></div>}
                    </>
                  )}
                  <div className="flex justify-between"><span className="text-muted-foreground">ডেলিভারি চার্জ</span><span>{deliveryCharge === 0 && (selectedQtyOffer || selectedBundle) ? 'ফ্রি' : formatPrice(deliveryCharge)}</span></div>
                  <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-bold"><span>সর্বমোট</span><span className="text-primary">{formatPrice(grandTotal)}</span></div>
                </div>

                {error && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
                <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 text-lg font-bold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50">
                  {submitting ? <><Loader2 className="h-5 w-5 animate-spin" /> অর্ডার হচ্ছে...</> : <><Zap className="h-5 w-5" /> অর্ডার কনফার্ম করুন — {formatPrice(grandTotal)}</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* BELOW: Full Product Details, Growing Guide, Trust, Reviews, FAQ */}
      <div className="border-t border-border">
        {hasDescription && (
          <section className="container-custom py-6">
            <h2 className="mb-4 text-xl font-bold">পণ্যের বিস্তারিত</h2>
            <div className="whitespace-pre-line text-muted-foreground">{landing.description || product.description}</div>
          </section>
        )}

        {hasGrowingGuide && (
          <section className="container-custom py-6">
            <h2 className="mb-4 text-xl font-bold">চাষের নির্দেশনা</h2>
            <div className="whitespace-pre-line text-muted-foreground">{landing.growing_guide}</div>
          </section>
        )}

        {hasTrustText && (
          <section className="bg-primary py-8 text-primary-foreground">
            <div className="container-custom text-center">
              <ShieldCheck className="mx-auto mb-2 h-10 w-10" />
              <p className="text-lg font-bold">{landing.trust_text}</p>
            </div>
          </section>
        )}

        {hasCodText && (
          <section className="container-custom py-6">
            <div className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
              <ShieldCheck className="h-8 w-8 flex-shrink-0 text-primary" />
              <div><h3 className="font-semibold">ক্যাশ অন ডেলিভারি</h3><p className="text-sm text-muted-foreground">{landing.cod_text}</p></div>
            </div>
          </section>
        )}

        {hasDeliveryText && (
          <section className="container-custom py-6">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-secondary/20 p-4">
              <Truck className="h-8 w-8 flex-shrink-0 text-primary" />
              <div><h3 className="font-semibold">ডেলিভারি তথ্য</h3><p className="text-sm text-muted-foreground">{landing.delivery_text}</p></div>
            </div>
          </section>
        )}

        {reviews.length > 0 && (
          <section className="container-custom py-6">
            <h2 className="mb-4 text-xl font-bold">গ্রাহকদের রিভিউ</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {reviews.map((r) => (
                <div key={r.id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="mb-1 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {r.customer_image && <img src={r.customer_image} alt="" className="h-8 w-8 rounded-full object-cover" />}
                      <span className="font-medium">{r.customer_name}</span>
                    </div>
                    <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />)}</div>
                  </div>
                  {r.review_image && <img src={r.review_image} alt="" className="mb-2 max-h-40 rounded-lg object-cover" />}
                  <p className="text-sm text-muted-foreground">{r.review}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="container-custom py-6">
          <h2 className="mb-4 text-xl font-bold">সাধারণ জিজ্ঞাসা</h2>
          <div className="space-y-2">
            {faqItems.map((item, idx) => (
              <details key={idx} className="group rounded-xl border border-border bg-card p-4">
                <summary className="flex cursor-pointer items-center justify-between font-medium">{item.question || item.q}<ChevronDown className="h-5 w-5 flex-shrink-0 transition-transform group-open:rotate-180" /></summary>
                <p className="mt-2 text-sm text-muted-foreground">{item.answer || item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      {/* Sticky Mobile CTA */}
      {(selectedQtyOffer || selectedBundle) && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background p-3 shadow-lg lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-sm font-medium">{selectedQtyOffer ? `${selectedQtyOffer.quantity}টি পণ্য` : selectedBundle?.bundle_name}</p><p className="text-lg font-bold text-primary">{formatPrice(grandTotal)}</p></div>
            <a href="#order-form" className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground">অর্ডার করুন</a>
          </div>
        </div>
      )}
      <PromotionalPopup location="offers" />
    </div>
  );
}
