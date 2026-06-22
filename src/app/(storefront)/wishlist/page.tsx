"use client";

import { useState, useEffect } from "react"
import { ProductCard } from "@/components/ui/product-card"
import { supabase } from "@/lib/supabase"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"

export default function WishlistPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    async function fetchWishlist() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('wishlists')
          .select(`
            id,
            products (
              id, title, slug, price, sale_price, status,
              product_images ( image_url, sort_order )
            )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) {
            // handle 42P01 (table not found) gracefully
            if (error.code !== '42P01') throw error;
        }

        if (data) {
          const formatted = data.map((w: any) => {
            const p = w.products;
            const images = p.product_images?.sort((a: any, b: any) => a.sort_order - b.sort_order) || [];
            return {
              id: p.slug, // ProductCard uses this for the URL
              dbId: p.id,
              title: p.title,
              price: p.price,
              salePrice: p.sale_price,
              image: images.length > 0 ? images[0].image_url : 'https://placehold.co/600x600?text=No+Image',
            }
          });
          setProducts(formatted);
        }
      } catch (err: any) {
        console.error("Error fetching wishlist", err);
      } finally {
        setLoading(false);
      }
    }
    fetchWishlist();
  }, []);

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-muted">Loading your wishlist...</div>
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <Heart className="h-16 w-16 text-muted mb-6" />
        <h1 className="heading-section mb-4">Your Wishlist</h1>
        <p className="text-muted mb-8 max-w-md">Please sign in to view and manage your saved items.</p>
        <Link href="/login">
          <Button variant="primary" size="lg">Sign In</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] px-6 md:px-16 py-12 min-h-[70vh]">
      <div className="mb-12">
        <h1 className="heading-section mb-2">Your Wishlist</h1>
        <p className="text-muted">You have {products.length} {products.length === 1 ? 'item' : 'items'} saved.</p>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-muted border-dashed rounded-2xl bg-secondary/30">
          <Heart className="h-12 w-12 text-muted mb-4" />
          <h3 className="text-xl font-bold mb-2">Your wishlist is empty</h3>
          <p className="text-muted mb-8">Start saving your favorite items by clicking the heart icon on products.</p>
          <Link href="/products">
            <Button variant="primary">Explore Products</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4 lg:grid-cols-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
