-- Enable the pgvector extension to work with embedding vectors
create extension if not exists vector;

-- Add an embedding column to the products table (Gemini text-embedding-004 has 768 dimensions)
alter table products add column if not exists embedding vector(768);

-- Create a function to search for products
create or replace function match_products (
  query_embedding vector(768),
  match_threshold float,
  match_count int
)
returns table (
  id uuid,
  title text,
  slug text,
  description text,
  price numeric,
  sale_price numeric,
  image_url text,
  similarity float
)
language sql stable
as $$
  select
    p.id,
    p.title,
    p.slug,
    p.description,
    p.price,
    p.sale_price,
    (select image_url from product_images pi where pi.product_id = p.id order by sort_order limit 1) as image_url,
    1 - (p.embedding <=> query_embedding) as similarity
  from products p
  where p.status = 'active'
    and 1 - (p.embedding <=> query_embedding) > match_threshold
  order by p.embedding <=> query_embedding
  limit match_count;
$$;
