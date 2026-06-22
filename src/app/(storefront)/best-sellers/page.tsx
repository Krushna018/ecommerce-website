"use client";

import { useState, useEffect } from "react"
import { ProductCard } from "@/components/ui/product-card"
import { supabase } from "@/lib/supabase"

export default function BestSellersPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true)
      // Since we don't track actual sales volume yet, we will just fetch a random selection
      // of premium products to simulate "Best Sellers" for this demo
      const { data } = await supabase
        .from('products')
        .select(`
          id, title, slug, price, sale_price,
          product_images ( image_url, sort_order )
        `)
        .eq('status', 'active')
        .order('price', { ascending: false }) // Show highest priced items as "best sellers"
        .limit(8)
      
      if (data) {
        setProducts(data.map(p => {
          const images = p.product_images?.sort((a: any, b: any) => a.sort_order - b.sort_order) || []
          return {
            id: p.slug,
            title: p.title,
            price: p.price,
            salePrice: p.sale_price,
            image: images.length > 0 ? images[0].image_url : 'https://placehold.co/600x600?text=No+Image',
            secondaryImage: images.length > 1 ? images[1].image_url : undefined,
          }
        }))
      }
      setLoading(false)
    }
    
    fetchProducts()
  }, [])

  return (
    <div className="mx-auto max-w-[1440px] px-6 md:px-16 py-12">
      <h1 className="heading-section mb-4">Best Sellers</h1>
      <p className="text-muted mb-8">Our most popular premium essentials.</p>
      
      {loading ? (
        <div className="flex justify-center py-20 text-muted">Loading best sellers...</div>
      ) : products.length === 0 ? (
        <div className="flex justify-center py-20 text-muted">No products found.</div>
      ) : (
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
