'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Minus, Plus, ShoppingCart, Zap, Truck, ShieldCheck, Check, Star, MessageCircle, Gift, Package, ChevronDown, Heart } from 'lucide-react';
import { ProductGallery } from '@/components/site/product-gallery';
import { getProductBySlug, getReviews, getProducts, getEffectivePrice, getDiscountPercent, formatPrice, getRelatedProducts, getProductFaqs, getBundleOffers, getActivePromotions, getProductVariants, getBulkPricing, addRecentlyViewed, toggleWishlist } from '@/lib/data';
import { addToCart } from '@/lib/cart';
import { toast } from '@/components/site/toast-provider';
import { ProductCard } from '@/components/site/product-card';
import { ReviewForm } from '@/components/site/review-form';
import { supabase } from '@/lib/supabase/client';
import type { Product, Review, ProductFaq, BundleOffer, Promotion, PromotionGift, ProductVariant, BulkPricing } from '@/lib/supabase/types';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isVerifiedPurchase, setIsVerifiedPurchase] = useState(false);
  const [faqs, setFaqs] = useState<ProductFaq[]>([]);
  const [bundles, setBundles] = useState<BundleOffer[]>([]);
  const [promotions, setPromotions] = useState<{ promotion: Promotion; gifts: PromotionGift[]; giftProducts: Product[] }[]>([]);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [notifyPhone, setNotifyPhone] = useState('');
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifySent, setNotifySent] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [bulkTiers, setBulkTiers] = useState<BulkPricing[]>([]);
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    setLoading(true);
    getProductBySlug(slug).then(async (p) => {
      setProduct(p);
      if (p) {
        addRecentlyViewed(p);
        getReviews(p.id).then(setReviews);
        getBundleOffers(p.id).then(setBundles);
        getProductFaqs(p.id).then(setFaqs);
        getActivePromotions().then(setPromotions);
        getProductVariants(p.id).then((vs) => { setVariants(vs); if (vs.length > 0) setSelectedVariant(vs[0]); else getBulkPricing(p.id).then(setBulkTiers); });
        if (p.related_product_ids && p.related_product_ids.length > 0) {
          getRelatedProducts(p.id, p.related_product_ids).then(setRelated);
        } else {
          const allProducts = await getProducts({ category_id: p.category_id || undefined });
          setRelated(allProducts.filter((item) => item.id !== p.id).slice(0, 4));
        }
      }
      setLoading(false);
    });
  }, [slug]);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session?.user) {
        setCurrentUser(data.session.user);
        if (product) {
          const { data: wl } = await supabase.from('wishlists').select('id').eq('user_id', data.session.user.id).eq('product_id', product.id).maybeSingle();
          setInWishlist(!!wl);
          const { data: orders } = await supabase
            .from('orders')
            .select('id, status')
            .eq('user_id', data.session.user.id)
            .eq('status', 'delivered');
          if (orders && orders.length > 0) {
            const orderIds = orders.map((o) => o.id);
            const { data: orderItems } = await supabase
              .from('order_items')
              .select('product_id')
              .in('order_id', orderIds)
              .eq('product_id', product.id);
            setIsVerifiedPurchase((orderItems || []).length > 0);
          }
        }
      }
    });
  }, [product]);

  if (loading) {
    return (
      <div className="container-custom py-12">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-2xl bg-secondary" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded bg-secondary" />
            <div className="h-6 w-1/2 animate-pulse rounded bg-secondary" />
            <div className="h-24 w-full animate-pulse rounded bg-secondary" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-custom py-12 text-center">
        <h1 className="text-2xl font-bold">প্রোডাক্ট পাওয়া যায়নি</h1>
        <a href="/all-products" className="mt-4 inline-block text-primary hover:underline">সকল প্রোডাক্ট দেখুন</a>
      </div>
    );
  }

  const price = getEffectivePrice(product);
  const discount = getDiscountPercent(product);
  const images = product.images && product.images.length > 0 ? product.images : (product.image ? [product.image] : []);

  const effectivePrice = selectedVariant ? (selectedVariant.sale_price && selectedVariant.sale_price > 0 && selectedVariant.sale_price < selectedVariant.regular_price ? selectedVariant.sale_price : selectedVariant.regular_price) : price;
  const effectiveStock = selectedVariant ? selectedVariant.stock : product.stock;
  const inStock = effectiveStock > 0;

  const applicableBulk = bulkTiers.filter((b) => b.min_quantity <= quantity).sort((a, b) => b.min_quantity - a.min_quantity)[0];
  const finalUnitPrice = applicableBulk ? applicableBulk.unit_price : effectivePrice;

  const handleAddToCart = () => {
    if (!inStock) { toast('পণ্যটি স্টকে নেই', 'error'); return false; }
    if (product.min_order_qty && quantity < product.min_order_qty) { toast(`ন্যূনতম ${product.min_order_qty} টি কিনতে হবে`, 'error'); return false; }
    if (product.max_order_qty && quantity > product.max_order_qty) { toast(`সর্বোচ্চ ${product.max_order_qty} টি কিনতে পারবেন`, 'error'); return false; }
    addToCart(product, quantity, {
      name: selectedVariant ? `${product.name_bn} (${selectedVariant.name})` : product.name_bn,
      unit_price: finalUnitPrice,
      variant_id: selectedVariant?.id,
      variant_name: selectedVariant?.name,
    });
    toast('কার্টে যোগ করা হয়েছে');
    return true;
  };

  const handleBuyNow = () => {
    if (handleAddToCart()) router.push('/checkout');
  };

  const handleWishlist = async () => {
    if (!currentUser) { toast('উইশলিস্টে যোগ করতে লগইন করুন', 'error'); router.push('/login'); return; }
    const added = await toggleWishlist(currentUser.id, product.id);
    setInWishlist(added);
    toast(added ? 'উইশলিস্টে যোগ করা হয়েছে' : 'উইশলিস্ট থেকে সরানো হয়েছে');
  };

  const handleNotifyMe = async () => {
    if (!notifyPhone) { toast('ফোন নম্বর দিন', 'error'); return; }
    const { error } = await supabase.from('stock_notifications').insert({ product_id: product.id, phone: notifyPhone, email: notifyEmail || null });
    if (error) { toast('সংরক্ষণ ব্যর্থ', 'error'); return; }
    setNotifySent(true);
    toast('আপনাকে স্টকে এলে জানানো হবে');
  };

  const handleAddBundleToCart = (bundle: BundleOffer) => {
    addToCart(product, bundle.quantity, {
      name: `${bundle.bundle_name} (${product.name_bn})`,
      unit_price: bundle.bundle_price / bundle.quantity,
      bundle_id: bundle.id,
    });
    toast(`${bundle.bundle_name} কার্টে যোগ করা হয়েছে`);
  };

  const seedInfoFields = [
    { label: 'বীজের ধরন', value: product.seed_type },
    { label: 'জাত', value: product.variety },
    { label: 'ব্র্যান্ড', value: product.brand },
    { label: 'উৎপত্তি', value: product.origin },
    { label: 'মৌসুম', value: product.season },
    { label: 'বপনের মৌসুম', value: product.planting_season },
    { label: 'অঙ্কুরোন সময়', value: product.germination_time },
    { label: 'অঙ্কুরোন হার', value: product.germination_rate },
    { label: 'ফসল তোলার সময়', value: product.harvest_time },
    { label: 'গাছের দূরত্ব', value: product.plant_spacing },
    { label: 'বপনের গভীরতা', value: product.planting_depth },
    { label: 'সূর্যালোক', value: product.sunlight },
    { label: 'পানির প্রয়োজন', value: product.water_requirement },
    { label: 'মাটির ধরন', value: product.soil_type },
    { label: 'চাষের স্থান', value: product.growing_location },
    { label: 'প্যাকেটের ওজন', value: product.packet_weight },
    { label: 'বীজের পরিমাণ', value: product.seed_quantity },
    { label: 'প্রত্যাশিত ফলন', value: product.expected_yield },
  ].filter((f) => f.value);

  return (
    <div className="container-custom py-6">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image gallery */}
        <ProductGallery images={images} alt={product.name_bn} discount={discount} />

        {/* Product info */}
        <div>
          {product.name_en && <p className="text-sm text-muted-foreground">{product.name_en}</p>}
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{product.name_bn}</h1>
          {product.sku && <p className="mt-2 text-sm text-muted-foreground">SKU: {product.sku}</p>}

          {/* Price */}
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-primary">{formatPrice(finalUnitPrice)}</span>
            {discount > 0 && !selectedVariant && (
              <span className="text-lg text-muted-foreground line-through">{formatPrice(product.regular_price)}</span>
            )}
            {selectedVariant && selectedVariant.sale_price && selectedVariant.sale_price > 0 && selectedVariant.sale_price < selectedVariant.regular_price && (
              <span className="text-lg text-muted-foreground line-through">{formatPrice(selectedVariant.regular_price)}</span>
            )}
          </div>

          {/* Variant Selector */}
          {variants.length > 0 && (
            <div className="mt-4">
              <label className="mb-2 block text-sm font-medium">ভেরিয়েন্ট নির্বাচন করুন</label>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button key={v.id} onClick={() => setSelectedVariant(v)} className={`rounded-xl border-2 px-4 py-2.5 text-sm font-medium transition-colors ${selectedVariant?.id === v.id ? 'border-primary bg-primary/5 text-primary' : 'border-border bg-card hover:border-primary/30'}`}>
                    {v.name} — {formatPrice(v.sale_price && v.sale_price > 0 && v.sale_price < v.regular_price ? v.sale_price : v.regular_price)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bulk Pricing Display */}
          {bulkTiers.length > 0 && (
            <div className="mt-4 rounded-xl bg-secondary/20 p-3">
              <p className="mb-1 text-sm font-medium">বাল্ক প্রাইসিং:</p>
              {bulkTiers.map((b, idx) => (
                <p key={idx} className="text-sm text-muted-foreground">{b.min_quantity}+ টি → {formatPrice(b.unit_price)}/টি</p>
              ))}
            </div>
          )}

          {/* Wishlist */}
          <button onClick={handleWishlist} className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
            <Heart className={`h-4 w-4 ${inWishlist ? 'fill-primary text-primary' : ''}`} /> {inWishlist ? 'উইশলিস্টে আছে' : 'উইশলিস্টে যোগ করুন'}
          </button>

          {/* Stock */}
          <div className="mt-2">
            {inStock ? (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600">
                <Check className="h-4 w-4" /> স্টকে আছে ({effectiveStock} টি)
                {product.show_low_stock && effectiveStock <= (product.low_stock_threshold || 5) && (
                  <span className="ml-1 text-orange-600">— মাত্র {effectiveStock} প্যাকেট বাকি!</span>
                )}
              </span>
            ) : (
              <span className="text-sm font-medium text-destructive">স্টকে নেই</span>
            )}
          </div>

          {/* Short description */}
          {product.short_description && (
            <p className="mt-4 text-sm text-muted-foreground">{product.short_description}</p>
          )}

          {/* Quantity */}
          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium">পরিমাণ</label>
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-lg border border-input">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 hover:bg-secondary"
                  aria-label="কমান"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-3 hover:bg-secondary"
                  aria-label="বাড়ান"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <span className="text-sm text-muted-foreground">মোট: {formatPrice(finalUnitPrice * quantity)}</span>
            </div>
          </div>

          {/* Buttons */}
          {inStock ? (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button onClick={handleAddToCart} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-primary/30 bg-secondary/50 py-3 font-semibold text-primary transition-colors hover:bg-secondary">
                <ShoppingCart className="h-5 w-5" /> কার্টে যোগ করুন
              </button>
              <button onClick={handleBuyNow} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                <Zap className="h-5 w-5" /> এখনই কিনুন
              </button>
            </div>
          ) : (
            <div className="mt-6">
              {!notifySent ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <p className="mb-3 font-semibold text-amber-800">এই বীজটি বর্তমানে স্টকে নেই</p>
                  {!notifyOpen ? (
                    <button onClick={() => setNotifyOpen(true)} className="rounded-xl bg-amber-600 px-4 py-2.5 font-semibold text-white hover:bg-amber-700">স্টকে এলে আমাকে জানান</button>
                  ) : (
                    <div className="space-y-2">
                      <input value={notifyPhone} onChange={(e) => setNotifyPhone(e.target.value)} placeholder="ফোন নম্বর *" className="input-bangla" />
                      <input value={notifyEmail} onChange={(e) => setNotifyEmail(e.target.value)} placeholder="ইমেইল (ঐচ্ছিক)" className="input-bangla" />
                      <button onClick={handleNotifyMe} className="rounded-xl bg-amber-600 px-4 py-2.5 font-semibold text-white hover:bg-amber-700">নোটিফিকেশন চালু করুন</button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-green-800">
                  <Check className="inline h-5 w-5" /> স্টকে এলে আপনাকে জানানো হবে।
                </div>
              )}
            </div>
          )}

          {/* Trust badges */}
          <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-border bg-secondary/20 p-4 sm:grid-cols-3">
            <div className="flex items-center gap-2 text-sm">
              <Truck className="h-5 w-5 text-primary" />
              <span>সারাদেশে ডেলিভারি</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <span>ক্যাশ অন ডেলিভারি</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check className="h-5 w-5 text-primary" />
              <span>১০০% অরিজিনাল বীজ</span>
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      {product.description && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">বিস্তারিত</h2>
          <div className="prose prose-sm max-w-none">
            <p className="whitespace-pre-line text-muted-foreground">{product.description}</p>
          </div>
        </section>
      )}

      {/* Features */}
      {product.features && product.features.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold">বৈশিষ্ট্য</h2>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {product.features.map((f, idx) => (
              <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="h-4 w-4 text-primary" />
                {f}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Benefits */}
      {product.benefits && product.benefits.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold">উপকারিতা</h2>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {product.benefits.map((b, idx) => (
              <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="h-4 w-4 text-primary" />
                {b}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Seed info */}
      {seedInfoFields.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold">বীজের বিস্তারিত তথ্য</h2>
          <div className="overflow-hidden rounded-2xl border border-border">
            <table className="w-full text-sm">
              <tbody>
                {seedInfoFields.map((field, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-secondary/20' : ''}>
                    <td className="w-1/3 px-4 py-3 font-medium">{field.label}</td>
                    <td className="px-4 py-3 text-muted-foreground">{field.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Cultivation */}
      {product.cultivation_instructions && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold">চাষের নির্দেশনা</h2>
          <p className="whitespace-pre-line text-sm text-muted-foreground">{product.cultivation_instructions}</p>
        </section>
      )}

      {/* Storage */}
      {product.storage_instructions && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold">সংরক্ষণ</h2>
          <p className="text-sm text-muted-foreground">{product.storage_instructions}</p>
        </section>
      )}

      {/* Bundle Offers (Frequently Bought Together) */}
      {bundles.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold">একসাথে কিনুন</h2>
          <div className="space-y-3">
            {bundles.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
                <div>
                  <p className="font-semibold">{b.bundle_name}</p>
                  <p className="text-sm text-muted-foreground">{b.quantity} টি — সাধারণ মূল্য: <span className="line-through">{formatPrice((product.regular_price || product.sale_price || 0) * b.quantity)}</span></p>
                  <p className="text-sm font-bold text-primary">বান্ডেল মূল্য: {formatPrice(b.bundle_price)}</p>
                  <p className="text-sm text-green-600">সাশ্রয়: {formatPrice(((product.regular_price || product.sale_price || 0) * b.quantity) - b.bundle_price)}</p>
                </div>
                <button onClick={() => handleAddBundleToCart(b)} className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-semibold text-primary-foreground hover:bg-primary/90">
                  <Package className="h-4 w-4" /> কার্টে যোগ করুন
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Free Gift Promotion */}
      {promotions.length > 0 && inStock && (
        <section className="mt-8">
          {promotions.map(({ promotion, giftProducts }) => (
            <div key={promotion.id} className="rounded-2xl border-2 border-green-300 bg-green-50 p-5">
              <div className="flex items-center gap-2">
                <Gift className="h-6 w-6 text-green-600" />
                <p className="font-bold text-green-800">{promotion.name}</p>
              </div>
              <p className="mt-1 text-sm text-green-700">
                {promotion.min_quantity > 0 && `${promotion.min_quantity} টি বীজ কিনলে `}
                {promotion.min_amount > 0 && `৳${promotion.min_amount} এর বেশি কিনলে `}
                {promotion.gift_mode === 'choose' ? 'একটি ফ্রি বীজ বেছে নিন!' : 'ফ্রি বীজ পাবেন!'}
              </p>
              {promotion.gift_mode === 'automatic' && giftProducts[0] && (
                <div className="mt-3 flex items-center gap-3 rounded-xl bg-white p-3">
                  {giftProducts[0].image && <img src={giftProducts[0].image} alt={giftProducts[0].name_bn} className="h-12 w-12 rounded-lg object-cover" />}
                  <div>
                    <p className="text-sm font-medium">{giftProducts[0].name_bn}</p>
                    <p className="text-xs text-green-600">ফ্রি — {formatPrice(giftProducts[0].regular_price)} মূল্যের</p>
                  </div>
                </div>
              )}
              {promotion.gift_mode === 'choose' && (
                <div className="mt-3 space-y-2">
                  {giftProducts.map((gp) => (
                    <div key={gp.id} className="flex items-center gap-3 rounded-xl bg-white p-3">
                      {gp.image && <img src={gp.image} alt={gp.name_bn} className="h-12 w-12 rounded-lg object-cover" />}
                      <div>
                        <p className="text-sm font-medium">{gp.name_bn}</p>
                        <p className="text-xs text-green-600">ফ্রি — {formatPrice(gp.regular_price)} মূল্যের</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Seed Quality Info */}
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-bold">বীজের গুণমান ও গুরুত্বপূর্ণ তথ্য</h2>
        <div className="rounded-2xl border border-border bg-secondary/20 p-5 text-sm text-muted-foreground">
          <p>বীজের অঙ্কুরোন ও ফসলের ফলাফল নির্ভর করে সংরক্ষণ, তাপমাত্রা, আবহাওয়া, মাটির গুণমান, পানি, বপন পদ্ধতি এবং চাষের পরিবেশের উপর। সঠিক যত্ন নিলে সেরা ফলাফল পাওয়া যায়।</p>
        </div>
      </section>

      {/* Product FAQ */}
      {faqs.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold">সাধারণ প্রশ্ন ও উত্তর</h2>
          <div className="space-y-2">
            {faqs.map((f, idx) => (
              <div key={f.id} className="overflow-hidden rounded-xl border border-border bg-card">
                <button onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)} className="flex w-full items-center justify-between p-4 text-left">
                  <span className="font-medium">{f.question_bn}</span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${openFaqIdx === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaqIdx === idx && (
                  <div className="border-t border-border p-4 text-sm text-muted-foreground">{f.answer_bn}</div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reviews Section */}
      <section className="mt-12">
        <h2 className="mb-4 text-xl font-bold">কাস্টমার রিভিউ</h2>

        {/* Summary */}
        <div className="mb-6 flex flex-wrap items-center gap-6 rounded-2xl border border-border bg-card p-5">
          <div className="text-center">
            <p className="text-4xl font-bold text-primary">
              {reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '—'}
            </p>
            <div className="mt-1 flex justify-center gap-0.5">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} className={`h-4 w-4 ${reviews.length > 0 && (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) >= s ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
              ))}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{reviews.length} টি রিভিউ</p>
          </div>
          <div className="flex-1">
            <ReviewForm
              productId={product.id}
              productName={product.name_bn}
              user={currentUser}
              isVerifiedPurchase={isVerifiedPurchase}
              onSubmitted={() => getReviews(product.id).then(setReviews)}
            />
          </div>
        </div>

        {/* Existing Reviews */}
        {reviews.length > 0 && (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-border bg-card p-5">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                      {r.customer_name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium">{r.customer_name}</span>
                    {r.verified_purchase && (
                      <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                        <Check className="h-3 w-3" /> Verified Purchase
                      </span>
                    )}
                  </div>
                  <span className="flex gap-0.5">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className={`h-4 w-4 ${r.rating >= s ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                    ))}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{r.review}</p>
                {r.photo && <img src={r.photo} alt="" className="mt-3 h-24 w-24 rounded-lg border border-border object-cover" />}
                {r.admin_reply && (
                  <div className="mt-3 rounded-xl border-l-4 border-primary bg-primary/5 p-3">
                    <p className="text-sm font-semibold text-primary">SEED BARI-এর উত্তর:</p>
                    <p className="mt-1 text-sm text-muted-foreground">{r.admin_reply}</p>
                  </div>
                )}
                <p className="mt-2 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString('bn-BD')}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-xl font-bold">এই বীজগুলিও দেখতে পারেন</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Structured Data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Product",
        "name": product.name_bn,
        "image": images,
        "description": product.short_description || product.description || product.name_bn,
        "sku": product.sku || product.slug,
        "brand": product.brand ? { "@type": "Brand", "name": product.brand } : { "@type": "Brand", "name": "SEED BARI" },
        "offers": {
          "@type": "Offer",
          "priceCurrency": "BDT",
          "price": price,
          "availability": inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
        },
        ...(reviews.length > 0 ? {
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1),
            "reviewCount": reviews.length
          }
        } : {})
      })}} />
    </div>
  );
}
