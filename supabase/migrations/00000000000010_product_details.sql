ALTER TABLE products 
ADD COLUMN IF NOT EXISTS specifications TEXT,
ADD COLUMN IF NOT EXISTS shipping_returns TEXT;
