-- Create store_settings table
CREATE TABLE IF NOT EXISTS public.store_settings (
    id TEXT PRIMARY KEY,
    meta_title_template TEXT,
    meta_description TEXT,
    ga_tracking_id TEXT,
    fb_pixel_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Enable read access for all users" ON public.store_settings
    FOR SELECT
    USING (true);

CREATE POLICY "Enable full access for authenticated users only" ON public.store_settings
    FOR ALL
    USING (auth.role() = 'authenticated');

-- Insert default settings
INSERT INTO public.store_settings (id, meta_title_template, meta_description, ga_tracking_id, fb_pixel_id)
VALUES (
    'global', 
    '{Page Title} | Premium Store', 
    'Discover our premium collection of everyday essentials.',
    '',
    ''
) ON CONFLICT (id) DO NOTHING;
