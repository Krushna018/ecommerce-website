const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const https = require('https');

// Load environment variables manually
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

async function downloadImage(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`Failed to download image: ${res.statusCode}`));
        return;
      }
      
      const data = [];
      res.on('data', (chunk) => data.push(chunk));
      res.on('end', () => resolve(Buffer.concat(data)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function migrateImages() {
  console.log("Starting DB Image Migration...");

  // 1. Migrate Categories
  console.log("Fetching categories...");
  const { data: categories } = await supabase.from('categories').select('*');
  
  for (const cat of categories || []) {
    if (cat.image_url && cat.image_url.includes('unsplash.com')) {
      console.log(`Migrating image for category: ${cat.name}`);
      try {
        const buffer = await downloadImage(cat.image_url);
        const fileName = `migrated-categories/${cat.slug}-${Date.now()}.jpg`;
        
        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, buffer, { contentType: 'image/jpeg' });
          
        if (uploadError) throw uploadError;
        
        const { data: publicUrlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName);
          
        await supabase.from('categories').update({ image_url: publicUrlData.publicUrl }).eq('id', cat.id);
        console.log(`  -> Success! New URL: ${publicUrlData.publicUrl}`);
      } catch (err) {
        console.error(`  -> Failed to migrate category ${cat.name}:`, err.message);
      }
    }
  }

  // 2. Migrate Product Images
  console.log("\nFetching product images...");
  const { data: productImages } = await supabase.from('product_images').select('*');
  
  for (const img of productImages || []) {
    if (img.image_url && img.image_url.includes('unsplash.com')) {
      console.log(`Migrating product image ID: ${img.id}`);
      try {
        const buffer = await downloadImage(img.image_url);
        const fileName = `migrated-products/${img.product_id}-${Date.now()}.jpg`;
        
        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, buffer, { contentType: 'image/jpeg' });
          
        if (uploadError) throw uploadError;
        
        const { data: publicUrlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName);
          
        await supabase.from('product_images').update({ image_url: publicUrlData.publicUrl }).eq('id', img.id);
        console.log(`  -> Success! New URL: ${publicUrlData.publicUrl}`);
      } catch (err) {
        console.error(`  -> Failed to migrate product image ${img.id}:`, err.message);
      }
    }
  }

  console.log("\nDatabase Image Migration Complete!");
}

migrateImages();
