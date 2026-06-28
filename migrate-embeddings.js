import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const geminiApiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

if (!geminiApiKey) {
  console.error('Missing GOOGLE_GENERATIVE_AI_API_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function generateEmbedding(text) {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent?key=${geminiApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'models/gemini-embedding-2',
          outputDimensionality: 768,
          content: {
            parts: [{ text: text }]
          }
        })
      }
    );
    
    const data = await response.json();
    if (data.error) throw new Error(data.error.message);
    
    return data.embedding.values;
  } catch (error) {
    console.error('Error generating embedding:', error);
    return null;
  }
}

async function main() {
  console.log('Starting embedding migration...');

  const { data: products, error } = await supabase
    .from('products')
    .select('id, title, description, slug');

  if (error) {
    console.error('Error fetching products:', error);
    process.exit(1);
  }

  console.log(`Found ${products.length} products.`);

  for (const product of products) {
    console.log(`Generating embedding for: ${product.title}`);
    
    const textToEmbed = `
      Product: ${product.title}
      Description: ${product.description || ''}
      Category/Keywords: ${product.slug.replace(/-/g, ' ')}
    `.trim();

    const embedding = await generateEmbedding(textToEmbed);

    if (embedding) {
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
    
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  console.log('Embedding migration complete!');
}

main();
