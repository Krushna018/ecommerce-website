import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText } from 'ai';
import { createClient } from '@supabase/supabase-js';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  // Initialize Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Fetch some store context (e.g. categories and active products)
  const { data: categories } = await supabase.from('categories').select('name');
  const { data: products } = await supabase.from('products').select('title, price').eq('status', 'active').limit(20);

  const categoryList = categories?.map(c => c.name).join(', ') || '';
  const productList = products?.map(p => `${p.title} ($${p.price})`).join(', ') || '';

  const systemPrompt = `
    You are a friendly, helpful, and professional customer support assistant for an online premium e-commerce store.
    Your job is to assist customers, answer their questions, and help them find products.
    
    Here is some information about our store:
    - We sell premium products.
    - Our categories include: ${categoryList}.
    - Some of our popular active products are: ${productList}.
    
    Guidelines:
    - Keep your answers concise, polite, and directly helpful.
    - If a customer asks about a product we don't have, politely let them know and suggest something we do have.
    - If they ask about policies (shipping, returns), inform them that standard shipping takes 3-5 business days and returns are accepted within 30 days.
    - Do not use markdown tables unless explicitly asked. Use bullet points for readability.
    - Never invent fake products or fake prices.
  `;

  const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY,
  });

  // Call the language model
  const result = await streamText({
    model: google('models/gemini-1.5-flash-latest'),
    system: systemPrompt,
    messages,
  });

  // Respond with the stream
  return result.toDataStreamResponse();
}
