const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const https = require('https');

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

const assets = [
  { name: 'hero-bg', url: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=2000&q=80' },
  { name: 'hero-model', url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80' },
  { name: 'cat-womens', url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80' },
  { name: 'cat-accessories', url: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80' },
  { name: 'cat-mens', url: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=800&q=80' }
];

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

async function migrateBrandAssets() {
  console.log("Starting Brand Assets Migration...");
  
  for (const asset of assets) {
    console.log(`Migrating: ${asset.name}`);
    try {
      const buffer = await downloadImage(asset.url);
      const fileName = `${asset.name}-${Date.now()}.jpg`;
      
      const { error: uploadError } = await supabase.storage
        .from('brand-assets')
        .upload(fileName, buffer, { contentType: 'image/jpeg' });
        
      if (uploadError) throw uploadError;
      
      const { data: publicUrlData } = supabase.storage
        .from('brand-assets')
        .getPublicUrl(fileName);
        
      console.log(`  -> Success! [${asset.name}]: ${publicUrlData.publicUrl}`);
    } catch (err) {
      console.error(`  -> Failed to migrate ${asset.name}:`, err.message);
    }
  }

  console.log("\nBrand Assets Migration Complete!");
}

migrateBrandAssets();
