/*
# Create Al-Anoud Store Schema

## Overview
This migration creates the complete database schema for the Al-Anoud luxury store, including product categories, products, shopping cart, complaints, and password reset codes.

## New Tables

1. `categories` - Product categories (women's clothing, kids clothing, perfume brands, handbags, makeup, luxury perfumes)
   - id (uuid, primary key)
   - name (text, not null) - Arabic name
   - name_en (text) - English name
   - slug (text, unique) - URL-friendly identifier
   - icon (text) - Lucide icon name
   - sort_order (int) - display order
   - created_at (timestamp)

2. `products` - Products in the store
   - id (uuid, primary key)
   - category_id (uuid, foreign key to categories)
   - name (text, not null) - Arabic product name
   - brand (text) - brand name
   - description (text) - product description
   - price (numeric, not null) - price in SAR
   - original_price (numeric) - original price for discount display
   - image_url (text) - product image URL
   - stock (int, default 0) - available quantity
   - rating (numeric, default 5.0) - product rating
   - is_featured (boolean, default false) - featured products
   - created_at (timestamp)

3. `cart_items` - Shopping cart items per customer
   - id (uuid, primary key)
   - user_id (uuid, not null, defaults to auth.uid()) - owner
   - product_id (uuid, foreign key to products)
   - quantity (int, default 1) - quantity in cart
   - created_at (timestamp)

4. `complaints` - Customer complaints and emergency cases
   - id (uuid, primary key)
   - user_id (uuid, not null, defaults to auth.uid()) - owner
   - subject (text, not null) - complaint subject
   - category (text) - complaint category
   - message (text, not null) - complaint message
   - status (text, default 'pending') - pending/resolved/closed
   - created_at (timestamp)

5. `password_reset_codes` - Verification codes for password reset
   - id (uuid, primary key)
   - email (text, not null) - user email
   - code (text, not null) - 6-digit verification code
   - expires_at (timestamptz, not null) - code expiry
   - used (boolean, default false) - whether code was used
   - created_at (timestamp)

## Security
- RLS enabled on all tables
- categories: public read (anon + authenticated), no writes from frontend
- products: public read (anon + authenticated), no writes from frontend
- cart_items: owner-scoped CRUD (authenticated only, auth.uid() = user_id)
- complaints: owner-scoped CRUD (authenticated only, auth.uid() = user_id)
- password_reset_codes: managed via edge function with service role, no direct frontend access
*/

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_en text,
  slug text UNIQUE NOT NULL,
  icon text,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_categories" ON categories;
CREATE POLICY "public_read_categories" ON categories FOR SELECT
  TO anon, authenticated USING (true);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  name text NOT NULL,
  brand text,
  description text,
  price numeric(10,2) NOT NULL DEFAULT 0,
  original_price numeric(10,2),
  image_url text,
  stock int DEFAULT 0,
  rating numeric(2,1) DEFAULT 5.0,
  is_featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_products" ON products;
CREATE POLICY "public_read_products" ON products FOR SELECT
  TO anon, authenticated USING (true);

-- Cart items table
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity int NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id)
);

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_cart" ON cart_items;
CREATE POLICY "select_own_cart" ON cart_items FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_cart" ON cart_items;
CREATE POLICY "insert_own_cart" ON cart_items FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_cart" ON cart_items;
CREATE POLICY "update_own_cart" ON cart_items FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_cart" ON cart_items;
CREATE POLICY "delete_own_cart" ON cart_items FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Complaints table
CREATE TABLE IF NOT EXISTS complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  subject text NOT NULL,
  category text DEFAULT 'general',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_complaints" ON complaints;
CREATE POLICY "select_own_complaints" ON complaints FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_complaints" ON complaints;
CREATE POLICY "insert_own_complaints" ON complaints FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_complaints" ON complaints;
CREATE POLICY "update_own_complaints" ON complaints FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_complaints" ON complaints;
CREATE POLICY "delete_own_complaints" ON complaints FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Password reset codes table
CREATE TABLE IF NOT EXISTS password_reset_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  code text NOT NULL,
  expires_at timestamptz NOT NULL,
  used boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE password_reset_codes ENABLE ROW LEVEL SECURITY;

-- No policies: managed exclusively via edge function with service role key

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured);
CREATE INDEX IF NOT EXISTS idx_cart_items_user ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_complaints_user ON complaints(user_id);
CREATE INDEX IF NOT EXISTS idx_reset_codes_email ON password_reset_codes(email);
