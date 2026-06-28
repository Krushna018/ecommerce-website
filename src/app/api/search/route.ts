import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';

export async function POST(req: Request) {
  try {
    const { query } = await req.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    // Initialize Supabase
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Initialize Gemini
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

    // Generate embedding for the user's search query
    const response = await ai.models.embedContent({
      model: 'text-embedding-004',
      contents: query,
    });
    
    const queryEmbedding = response.embeddings[0].values;

    // Perform vector similarity search via RPC
    const { data: products, error } = await supabase.rpc('match_products', {
      query_embedding: queryEmbedding,
      match_threshold: 0.5, // minimum similarity score (adjust as needed)
      match_count: 5 // return top 5 results
    });

    if (error) {
      console.error('Supabase RPC Error:', error);
      return NextResponse.json({ error: 'Failed to search products' }, { status: 500 });
    }

    return NextResponse.json({ products });
  } catch (error: any) {
    console.error('Semantic Search Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
