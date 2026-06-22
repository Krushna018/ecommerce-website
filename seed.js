const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) env[match[1].trim()] = match[2].trim();
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const CATEGORIES = [
  { 
    name: "Apparel", 
    slug: "apparel", 
    description: "Modern, high-quality essentials.",
    image_url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
    sort_order: 1
  },
  { 
    name: "Accessories", 
    slug: "accessories", 
    description: "Premium everyday carry items and tech accessories.",
    image_url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
    sort_order: 2
  },
  { 
    name: "Footwear", 
    slug: "footwear", 
    description: "Clean, versatile shoes that fit a modern lifestyle.",
    image_url: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    sort_order: 3
  },
  { 
    name: "Home Goods", 
    slug: "home-goods", 
    description: "Aesthetic interior items that fit the lifestyle brand look.",
    image_url: "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=800&q=80",
    sort_order: 4
  }
];

const PRODUCTS = {
  apparel: [
    { title: "Minimalist Linen Shirt", sku: "APP-001", price: 85, description: "Crafted from 100% organic French linen, this shirt offers exceptional breathability and a relaxed drape.", images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1200&q=80"] },
    { title: "Heavyweight Cotton Hoodie", sku: "APP-002", price: 110, description: "Our 400gsm heavyweight cotton hoodie features a relaxed fit and incredibly soft brushed interior.", images: ["https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=80"] },
    { title: "Tailored Chino Pants", sku: "APP-003", price: 95, description: "Versatile, tailored fit chinos made from durable cotton twill with a hint of stretch.", images: ["https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1200&q=80"] }
  ],
  accessories: [
    { title: "Premium Leather Wallet", sku: "ACC-001", price: 65, description: "Handcrafted from full-grain Italian leather, this slim wallet holds up to 8 cards.", images: ["https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1200&q=80"] },
    { title: "Matte Black Aviators", sku: "ACC-002", price: 145, description: "Classic aviator silhouette with polarized lenses and a lightweight titanium frame.", images: ["https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=80"] },
    { title: "Chronograph Watch", sku: "ACC-003", price: 285, description: "Minimalist stainless steel watch with a reliable Japanese quartz movement.", images: ["https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1200&q=80"] }
  ],
  footwear: [
    { title: "Classic White Sneakers", sku: "FTW-001", price: 130, description: "The essential white sneaker. Premium Italian leather upper with a durable rubber sole.", images: ["https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=80"] },
    { title: "Suede Chelsea Boots", sku: "FTW-002", price: 195, description: "Timeless Chelsea boot profile in soft sand suede with elastic side panels.", images: ["https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=1200&q=80"] }
  ],
  "home-goods": [
    { title: "Soy Wax Candle", sku: "HMG-001", price: 45, description: "Hand-poured soy wax candle with notes of sandalwood, amber, and vanilla. 40-hour burn time.", images: ["https://images.unsplash.com/photo-1602874801007-bd458cb6c975?auto=format&fit=crop&w=1200&q=80"] },
    { title: "Ceramic Coffee Mug", sku: "HMG-002", price: 24, description: "Matte charcoal ceramic mug. Dishwasher and microwave safe.", images: ["https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1200&q=80"] }
  ]
};

async function seed() {
  console.log("Starting database seed...");

  for (const cat of CATEGORIES) {
    console.log(`Inserting category: ${cat.name}`);
    
    // Insert category
    const { data: categoryData, error: catError } = await supabase
      .from('categories')
      .upsert({
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        image_url: cat.image_url,
        sort_order: cat.sort_order
      }, { onConflict: 'slug' })
      .select('id')
      .single();

    if (catError) {
      console.error("Error inserting category:", catError);
      continue;
    }

    const categoryId = categoryData.id;
    const catProducts = PRODUCTS[cat.slug];

    for (const p of catProducts) {
      const pSlug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      console.log(`  Inserting product: ${p.title}`);

      // Insert product
      const { data: productData, error: prodError } = await supabase
        .from('products')
        .upsert({
          title: p.title,
          slug: pSlug,
          description: p.description,
          price: p.price,
          sku: p.sku,
          category_id: categoryId,
          status: 'active',
          stock_quantity: 100
        }, { onConflict: 'slug' })
        .select('id')
        .single();

      if (prodError) {
        console.error("  Error inserting product:", prodError);
        continue;
      }

      const productId = productData.id;

      // Delete existing images for product to avoid duplicates on re-run
      await supabase.from('product_images').delete().eq('product_id', productId);

      // Insert images
      for (let i = 0; i < p.images.length; i++) {
        await supabase
          .from('product_images')
          .insert({
            product_id: productId,
            image_url: p.images[i],
            sort_order: i
          });
      }
    }
  }

  console.log("Seed complete!");
}

seed();
