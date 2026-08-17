'use client';

import { supabase } from './supabase/client';
import type { Product } from './supabase/types';

export type CartItem = {
  product_id: string;
  name: string;
  slug: string;
  image: string;
  unit_price: number;
  regular_price: number;
  quantity: number;
  variant_id?: string;
  variant_name?: string;
  bundle_id?: string;
};

const CART_KEY = 'gazi_cart';

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(CART_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('cart-updated'));
}

export function addToCart(product: Product, quantity: number = 1, overrides?: Partial<Pick<CartItem, 'name' | 'unit_price' | 'variant_id' | 'variant_name' | 'bundle_id'>>) {
  const cart = getCart();
  const variantKey = overrides?.variant_id || overrides?.bundle_id;
  const existing = cart.find((item) => item.product_id === product.id && (item.variant_id || '') === (overrides?.variant_id || '') && (item.bundle_id || '') === (overrides?.bundle_id || ''));
  const price = overrides?.unit_price ?? (product.sale_price && product.sale_price > 0 && product.sale_price < product.regular_price
    ? product.sale_price
    : product.regular_price);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      product_id: product.id,
      name: overrides?.name || product.name_bn || product.name_en,
      slug: product.slug,
      image: product.image,
      unit_price: price,
      regular_price: product.regular_price,
      quantity: quantity,
      variant_id: overrides?.variant_id,
      variant_name: overrides?.variant_name,
      bundle_id: overrides?.bundle_id,
    });
  }
  saveCart(cart);
}

export function updateCartQuantity(productId: string, quantity: number) {
  const cart = getCart();
  const item = cart.find((i) => i.product_id === productId);
  if (item) {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      item.quantity = quantity;
      saveCart(cart);
    }
  }
}

export function removeFromCart(productId: string) {
  const cart = getCart().filter((item) => item.product_id !== productId);
  saveCart(cart);
}

export function clearCart() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CART_KEY);
  window.dispatchEvent(new Event('cart-updated'));
}

export function getCartTotal(): number {
  return getCart().reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
}

export function getCartCount(): number {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}
