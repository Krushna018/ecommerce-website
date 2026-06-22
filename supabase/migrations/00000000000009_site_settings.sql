ALTER TABLE public.store_settings
ADD COLUMN IF NOT EXISTS store_name TEXT DEFAULT 'STORE.',
ADD COLUMN IF NOT EXISTS store_tagline TEXT DEFAULT 'Premium Essentials for Everyday Living',
ADD COLUMN IF NOT EXISTS support_email TEXT DEFAULT 'support@store.com',
ADD COLUMN IF NOT EXISTS phone_number TEXT DEFAULT '+1 (555) 123-4567',
ADD COLUMN IF NOT EXISTS business_address TEXT DEFAULT '123 Commerce St, New York, NY 10001',
ADD COLUMN IF NOT EXISTS instagram_url TEXT DEFAULT 'https://instagram.com/store',
ADD COLUMN IF NOT EXISTS twitter_url TEXT DEFAULT 'https://twitter.com/store',
ADD COLUMN IF NOT EXISTS facebook_url TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS tiktok_url TEXT DEFAULT '';
