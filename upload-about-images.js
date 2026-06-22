const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const envFile = fs.readFileSync('.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) env[match[1].trim()] = match[2].trim();
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

const artifactDir = 'C:\\Users\\krush\\.gemini\\antigravity-ide\\brain\\0fb1040d-165b-4166-a053-5abf8b43bc15';

const images = [
  { name: 'home-hero', file: 'home_hero_new_1782017676730.png' },
  { name: 'home-cat-women', file: 'home_cat_women_1782017638304.png' },
  { name: 'home-cat-men', file: 'home_cat_men_1782017649448.png' },
  { name: 'home-cat-accessories', file: 'home_cat_accessories_1782017686908.png' },
];

async function upload() {
  console.log("Uploading Homepage images...");
  const urls = {};
  
  for (const img of images) {
    const filePath = path.join(artifactDir, img.file);
    const buffer = fs.readFileSync(filePath);
    const fileName = `${img.name}-${Date.now()}.png`;
    
    const { error } = await supabase.storage
      .from('brand-assets')
      .upload(fileName, buffer, { contentType: 'image/png' });
      
    if (error) {
      console.error(`Failed ${img.name}:`, error.message);
      continue;
    }
    
    const { data } = supabase.storage.from('brand-assets').getPublicUrl(fileName);
    urls[img.name] = data.publicUrl;
    console.log(`  ✓ ${img.name}: ${data.publicUrl}`);
  }
  
  console.log("\nAll URLs:", JSON.stringify(urls, null, 2));
}

upload();
