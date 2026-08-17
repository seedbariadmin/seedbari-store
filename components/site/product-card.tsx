'use client';

import Link from 'next/link';
import { ShoppingCart, Zap } from 'lucide-react';
import { formatPrice, getEffectivePrice, getDiscountPercent } from '@/lib/utils';
import type { Product } from '@/lib/supabase/types';
import { addToCart } from '@/lib/cart';
import { toast } from './toast-provider';
import { useRouter } from 'next/navigation';
import { useLang } from './language-provider';

export function ProductCard({ product, stackedActions = false }: { product: Product; stackedActions?: boolean }) {
  const router = useRouter();
  const { lang, t } = useLang();
  const price = getEffectivePrice(product);
  const discount = getDiscountPercent(product);
  const inStock = product.stock > 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) {
      toast(t('পণ্যটি স্টকে নেই', 'Out of stock'), 'error');
      return;
    }
    addToCart(product, 1);
    toast(t('কার্টে যোগ করা হয়েছে', 'Added to cart'));
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) {
      toast(t('পণ্যটি স্টকে নেই', 'Out of stock'), 'error');
      return;
    }
    addToCart(product, 1);
    router.push('/checkout');
  };

  return (
    <div className="card-product group">
      <Link href={`/product/${product.slug}`}>
        {/* Image */}
        <div className="pc-img-wrap">
          {product.image ? (
            <img
              src={product.image}
              alt={lang === 'en' ? (product.name_en || product.name_bn) : (product.name_bn || product.name_en)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <span className="text-4xl">🌱</span>
            </div>
          )}
          {discount > 0 && (
            <span className="pc-discount-badge">
              -{discount}%
            </span>
          )}
          {!inStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/70">
              <span className="rounded-lg bg-foreground px-3 py-1 text-sm font-medium text-background">
                {t('স্টকে নেই', 'Out of stock')}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="pc-content">
          <h3 className="pc-name">
            {lang === 'en' ? (product.name_en || product.name_bn) : (product.name_bn || product.name_en)}
          </h3>
          {lang === 'bn' && product.name_en && product.name_bn && (
            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{product.name_en}</p>
          )}

          {/* Price */}
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="pc-price">{formatPrice(price)}</span>
            {discount > 0 && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.regular_price)}
              </span>
            )}
          </div>

          {/* Buttons */}
          <div className={`mt-3 ${stackedActions ? 'flex flex-col gap-2 pc-stacked' : 'grid grid-cols-2 gap-1.5'}`}>
            <button
              onClick={handleAddToCart}
              disabled={!inStock}
              className={`pc-add-btn disabled:opacity-50 ${stackedActions ? 'w-full' : ''}`}
            >
              <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
              {t('কার্টে যোগ', 'Add to Cart')}
            </button>
            <button
              onClick={handleBuyNow}
              disabled={!inStock}
              className={`pc-buy-btn disabled:opacity-50 ${stackedActions ? 'w-full' : ''}`}
            >
              <Zap className="h-3.5 w-3.5 shrink-0" />
              {t('এখনই কিনুন', 'Buy Now')}
            </button>
          </div>
        </div>
      </Link>
    </div>
  );
}
