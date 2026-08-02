/*
# Add Admin Role and Admin Management Policies

## Overview
This migration introduces an admin role system so a designated store manager can
fully manage products, categories, and complaints from a separate admin site.
The admin is identified by an `is_admin` flag stored in `auth.users.raw_app_meta_data`
(user-immutable, set only by the service role) and verified via a SQL helper
function `is_admin()` that the RLS policies call.

## Changes

### 1. Helper Function: `is_admin()`
- `public.is_admin()` returns boolean
- Checks `auth.uid()` against `auth.users.raw_app_meta_data->>'is_admin' = 'true'`
- Used by RLS policies on products, categories, complaints
- SECURITY DEFINER so it can read `auth.users` (which normal roles cannot)

### 2. Admin-Write Policies on `products`
- Existing `public_read_products` (anon + authenticated SELECT) stays unchanged.
- New admin-only INSERT, UPDATE, DELETE policies via `is_admin()`.

### 3. Admin-Write Policies on `categories`
- Existing `public_read_categories` (anon + authenticated SELECT) stays unchanged.
- New admin-only INSERT, UPDATE, DELETE policies via `is_admin()`.

### 4. Admin-Read Policies on `complaints`
- Existing owner-scoped CRUD policies (user sees own complaints) stay unchanged.
- New admin-only SELECT policy so the manager can see ALL complaints.
- New admin-only UPDATE policy so the manager can change complaint status.

### 5. Admin-Read Policies on `cart_items`
- New admin-only SELECT policy so the manager can see all carts for order fulfillment.
- Existing owner-scoped CRUD stays unchanged.

## Security
- `is_admin()` reads from `raw_app_meta_data`, which is user-immutable — a regular
  user cannot elevate themselves by editing their profile.
- Only the service role (edge function / Supabase dashboard) can set
  `raw_app_meta_data.is_admin = 'true'`.
- All admin write policies require `is_admin() = true` in both USING and WITH CHECK.
- Public read access on products/categories is preserved (storefront still works).
- Owner-scoped policies on cart_items/complaints are preserved (customers still
  see only their own data).
*/

-- ============================================================
-- 1. Helper function: is_admin()
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = auth.uid()
      AND raw_app_meta_data->>'is_admin' = 'true'
  );
$$;

-- ============================================================
-- 2. Admin-write policies on products
-- ============================================================
-- SELECT stays public (existing policy)
-- Admin INSERT
DROP POLICY IF EXISTS "admin_insert_products" ON products;
CREATE POLICY "admin_insert_products" ON products FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

-- Admin UPDATE
DROP POLICY IF EXISTS "admin_update_products" ON products;
CREATE POLICY "admin_update_products" ON products FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Admin DELETE
DROP POLICY IF EXISTS "admin_delete_products" ON products;
CREATE POLICY "admin_delete_products" ON products FOR DELETE
  TO authenticated USING (public.is_admin());

-- ============================================================
-- 3. Admin-write policies on categories
-- ============================================================
-- Admin INSERT
DROP POLICY IF EXISTS "admin_insert_categories" ON categories;
CREATE POLICY "admin_insert_categories" ON categories FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

-- Admin UPDATE
DROP POLICY IF EXISTS "admin_update_categories" ON categories;
CREATE POLICY "admin_update_categories" ON categories FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Admin DELETE
DROP POLICY IF EXISTS "admin_delete_categories" ON categories;
CREATE POLICY "admin_delete_categories" ON categories FOR DELETE
  TO authenticated USING (public.is_admin());

-- ============================================================
-- 4. Admin policies on complaints (read all + update status)
-- ============================================================
-- Admin SELECT (sees ALL complaints, not just own)
DROP POLICY IF EXISTS "admin_select_complaints" ON complaints;
CREATE POLICY "admin_select_complaints" ON complaints FOR SELECT
  TO authenticated USING (public.is_admin());

-- Admin UPDATE (change status: pending -> resolved -> closed)
DROP POLICY IF EXISTS "admin_update_complaints" ON complaints;
CREATE POLICY "admin_update_complaints" ON complaints FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ============================================================
-- 5. Admin SELECT on cart_items (for order fulfillment overview)
-- ============================================================
DROP POLICY IF EXISTS "admin_select_cart_items" ON cart_items;
CREATE POLICY "admin_select_cart_items" ON cart_items FOR SELECT
  TO authenticated USING (public.is_admin());
