-- 1. Create a security definer function to check if the current user is an admin
-- This bypasses Row Level Security on the profiles table to prevent infinite recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- 2. Fix Profiles Policy
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT USING (public.is_admin());

-- 3. Fix Products Policy
DROP POLICY IF EXISTS "Admins can manage products" ON public.products;
CREATE POLICY "Admins can manage products" ON public.products USING (public.is_admin());

-- 4. Fix Orders Policy
DROP POLICY IF EXISTS "Admins manage orders" ON public.orders;
CREATE POLICY "Admins manage orders" ON public.orders USING (public.is_admin());

-- 5. Fix Storage Policies
DROP POLICY IF EXISTS "Admin Write Access product-images" ON storage.objects;
CREATE POLICY "Admin Write Access product-images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admin Write Access brand-assets" ON storage.objects;
CREATE POLICY "Admin Write Access brand-assets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'brand-assets' AND public.is_admin());

DROP POLICY IF EXISTS "Admin Write Access media-library" ON storage.objects;
CREATE POLICY "Admin Write Access media-library" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media-library' AND public.is_admin());

DROP POLICY IF EXISTS "Admin Delete Access media-library" ON storage.objects;
CREATE POLICY "Admin Delete Access media-library" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'media-library' AND public.is_admin());
