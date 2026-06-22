-- Insert Storage Buckets
INSERT INTO storage.buckets (id, name, public) VALUES 
  ('product-images', 'product-images', true),
  ('brand-assets', 'brand-assets', true),
  ('media-library', 'media-library', true),
  ('avatars', 'avatars', false)
ON CONFLICT (id) DO NOTHING;

-- Product Images Policies
CREATE POLICY "Public Read Access product-images" ON storage.objects FOR SELECT USING (bucket_id = 'product-images');
CREATE POLICY "Admin Write Access product-images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'product-images' AND (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- Brand Assets Policies
CREATE POLICY "Public Read Access brand-assets" ON storage.objects FOR SELECT USING (bucket_id = 'brand-assets');
CREATE POLICY "Admin Write Access brand-assets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'brand-assets' AND (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- Media Library Policies
CREATE POLICY "Public Read Access media-library" ON storage.objects FOR SELECT USING (bucket_id = 'media-library');
CREATE POLICY "Admin Write Access media-library" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media-library' AND (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Admin Delete Access media-library" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'media-library' AND (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- Avatars Policies
CREATE POLICY "Users can read own avatar" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can upload own avatar" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
