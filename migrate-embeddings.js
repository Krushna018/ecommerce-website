import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';
import * as dotenv from 'dotenv';
import * as fs from 'fs';

// Try to load .env.local first
if (fs.existsSync('.env.local')) {
  dotenv.config({ path: '.env.local' });
} else {
  dotenv.config();
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const geminiApiKey = process.env.GEMINI_API_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

if (!geminiApiKey) {
  console.error('Missing GEMINI_API_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const ai = new GoogleGenAI({ apiKey: geminiApiKey });

async function generateEmbedding(text) {
  try {
    const response = await ai.models.embedContent({
      model: 'text-embedding-004',
      contents: text,
    });
    return response.embeddings[0].values;
  } catch (error) {
    console.error('Error generating embedding:', error);
    return null;
  }
}

async function main() {
  console.log('Starting embedding migration...');

  // 1. Fetch all products
  const { data: products, error } = await supabase
    .from('products')
    .select('id, title, description, slug');

  if (error) {
    console.error('Error fetching products:', error);
    process.exit(1);
  }

  console.log(`Found ${products.length} products.`);

  // 2. Generate and store embeddings
  for (const product of products) {
    console.log(`Generating embedding for: ${product.title}`);
    
    // Create a rich string representation for the AI to embed
    const textToEmbed = `
      Product: ${product.title}
      Description: ${product.description || ''}
      Category/Keywords: ${product.slug.replace(/-/g, ' ')}
    `.trim();

    const embedding = await generateEmbedding(textToEmbed);

    if (embedding) {
      // 3. Save to database
      const { error: updateError } = await supabase
        .from('products')
        .update({ embedding })
        .eq('id', product.id);

      if (updateError) {
        console.error(`Error saving embedding for ${product.id}:`, updateError);
      } else {
        console.log(`✅ Saved embedding for ${product.title}`);
      }
    }
    
    // Rate limiting precaution (Google allows 1500 req/min for free tier, so we are safe, but good practice)
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  console.log('Embedding migration complete!');
}

main();
