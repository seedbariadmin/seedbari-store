import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

export const formatPrice = (price: number): string => {
  return '৳' + Number(price).toLocaleString('bn-BD');
};

export const formatPriceEn = (price: number): string => {
  return '৳' + Number(price).toLocaleString('en-US');
};
