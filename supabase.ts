import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export interface Category {
  id: string;
  name: string;
  name_en: string;
  slug: string;
  icon: string;
  sort_order: number;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  brand: string;
  description: string;
  price: number;
  original_price: number | null;
  image_url: string;
  stock: number;
  rating: number;
  is_featured: boolean;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  product: Product;
}

export interface Complaint {
  id: string;
  user_id: string;
  subject: string;
  category: string;
  message: string;
  status: string;
  created_at: string;
}

// Admin types
export interface AdminProductInput {
  name: string;
  brand: string;
  description: string;
  price: number;
  original_price: number | null;
  image_url: string;
  stock: number;
  rating: number;
  is_featured: boolean;
  category_id: string;
}

export interface AdminCategoryInput {
  name: string;
  name_en: string;
  slug: string;
  icon: string;
  sort_order: number;
}
