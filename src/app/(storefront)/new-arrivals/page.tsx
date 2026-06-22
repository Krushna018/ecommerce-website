"use client";

import { useState, useEffect } from "react"
import { ProductCard } from "@/components/ui/product-card"
import { supabase } from "@/lib/supabase"

export default function NewArrivalsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true)
      const { data } = await supabase
        .from('products')
        .select(`
          id, title, slug, price, sale_price, created_at,
          product_images ( image_url, sort_order )
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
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
            badge: "NEW"
          }
        }))
      }
      setLoading(false)
    }
    
    fetchProducts()
  }, [])

  return (
    <div className="mx-auto max-w-[1440px] px-6 md:px-16 py-12">
      <h1 className="heading-section mb-4">New Arrivals</h1>
      <p className="text-muted mb-8">The latest additions to our collection.</p>
      
      {loading ? (
        <div className="flex justify-center py-20 text-muted">Loading new arrivals...</div>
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
