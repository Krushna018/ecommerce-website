import Link from "next/link"
import { createClient } from "@supabase/supabase-js";
import { MessageCircle } from "lucide-react";

// Initialize Supabase Client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export async function Footer() {
  let settings = {
    store_name: "STORE.",
    store_tagline: "A production-grade e-commerce platform built with Next.js, Tailwind CSS, and Framer Motion.",
    support_email: "support@store.com",
    instagram_url: "",
    twitter_url: "",
    facebook_url: "",
    tiktok_url: ""
  };

  try {
    const { data } = await supabase
      .from('store_settings')
      .select('store_name, store_tagline, support_email, instagram_url, twitter_url, facebook_url, tiktok_url')
      .eq('id', 'global')
      .single();
      
    if (data) {
      settings = { ...settings, ...data };
    }
  } catch (error) {
    // Ignore error, fallback to defaults
  }

  return (
    <footer className="bg-secondary px-6 py-16 md:px-16">
      <div className="mx-auto max-w-[1440px] grid grid-cols-1 gap-12 md:grid-cols-4">
        <div>
          <span className="font-serif text-2xl font-bold tracking-tight text-foreground">
            {settings.store_name}
          </span>
          <p className="mt-4 text-sm text-muted leading-relaxed pr-4">
            {settings.store_tagline}
          </p>
          <a href={`mailto:${settings.support_email}`} className="mt-4 block text-sm font-medium text-accent hover:underline">
            {settings.support_email}
          </a>
        </div>
        
        <div>
          <h4 className="font-bold text-foreground mb-4">Shop</h4>
          <ul className="flex flex-col gap-2">
            <li><Link href="/products" className="text-sm text-muted hover:text-accent">All Products</Link></li>
            <li><Link href="/products?category=womens-apparel" className="text-sm text-muted hover:text-accent">Women's Collection</Link></li>
            <li><Link href="/products?category=mens-apparel" className="text-sm text-muted hover:text-accent">Men's Collection</Link></li>
            <li><Link href="/products?category=accessories" className="text-sm text-muted hover:text-accent">Accessories</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-foreground mb-4">Support</h4>
          <ul className="flex flex-col gap-2">
            <li><Link href="/faq" className="text-sm text-muted hover:text-accent">FAQ</Link></li>
            <li><Link href="/shipping" className="text-sm text-muted hover:text-accent">Shipping Policy</Link></li>
            <li><Link href="/returns" className="text-sm text-muted hover:text-accent">Returns Policy</Link></li>
            <li><Link href="/contact" className="text-sm text-muted hover:text-accent">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-foreground mb-4">Newsletter</h4>
          <p className="text-sm text-muted mb-4">Subscribe to receive updates, access to exclusive deals, and more.</p>
          <div className="flex gap-2">
            <input 
              type="email" 
              placeholder="Enter your email" 
              className="w-full border-b border-muted bg-transparent py-2 text-sm outline-none focus:border-accent"
            />
            <button className="text-sm font-bold uppercase tracking-wider text-accent hover:text-foreground transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1440px] mt-16 flex flex-col items-center justify-between border-t border-black/5 pt-8 md:flex-row">
        <p className="text-xs text-muted">© {new Date().getFullYear()} {settings.store_name}. All rights reserved.</p>
        <div className="mt-4 flex gap-4 md:mt-0">
          {settings.instagram_url && (
            <a href={settings.instagram_url} target="_blank" rel="noreferrer" className="text-muted hover:text-accent transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
            </a>
          )}
          {settings.facebook_url && (
            <a href={settings.facebook_url} target="_blank" rel="noreferrer" className="text-muted hover:text-accent transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
            </a>
          )}
          {settings.twitter_url && (
            <a href={settings.twitter_url} target="_blank" rel="noreferrer" className="text-muted hover:text-accent transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
            </a>
          )}
          {settings.tiktok_url && (
            <a href={settings.tiktok_url} target="_blank" rel="noreferrer" className="text-muted hover:text-accent transition-colors">
              <MessageCircle className="w-5 h-5" /> 
            </a>
          )}
        </div>
      </div>
    </footer>
  )
}
