"use client";

import { useState, useEffect, Suspense } from "react"
import { ProductCard } from "@/components/ui/product-card"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { useSearchParams } from "next/navigation"

function ProductListings() {
  const searchParams = useSearchParams()
  const categorySlug = searchParams.get('category')
  const searchQuery = searchParams.get('q')
  
  const [sortBy, setSortBy] = useState("newest")
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true)
      let query = supabase
        .from('products')
        .select(`
          id, title, slug, price, sale_price, category_id,
          categories ( slug ),
          product_images ( image_url, sort_order )
        `)
        .eq('status', 'active')

      if (searchQuery) {
        // Use AI Semantic Search
        try {
          const response = await fetch('/api/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: searchQuery })
          });
          const { products: searchResults } = await response.json();
          
          if (searchResults) {
            let formatted = searchResults.map((p: any) => ({
              id: p.slug,
              title: p.title,
              price: p.price,
              salePrice: p.sale_price,
              image: p.image_url || 'https://placehold.co/600x600?text=No+Image',
            }));
            
            if (sortBy === 'newest') formatted.sort((a: any, b: any) => (b.id > a.id ? 1 : -1));
            if (sortBy === 'price-low') formatted.sort((a: any, b: any) => (a.salePrice || a.price) - (b.salePrice || b.price));
            if (sortBy === 'price-high') formatted.sort((a: any, b: any) => (b.salePrice || b.price) - (a.salePrice || a.price));
            
            setProducts(formatted);
          }
        } catch (e) {
          console.error('Semantic search failed:', e);
        }
      } else {
        // Standard Database Query
        const { data } = await query
  
        if (data) {
          let filteredData = data
  
          // If category filter is applied, filter the results
          if (categorySlug) {
            filteredData = data.filter(p => p.categories?.slug === categorySlug)
          }
  
          const formatted = filteredData.map(p => {
            const images = p.product_images?.sort((a: any, b: any) => a.sort_order - b.sort_order) || []
            return {
              id: p.slug,
              title: p.title,
              price: p.price,
              salePrice: p.sale_price,
              image: images.length > 0 ? images[0].image_url : 'https://placehold.co/600x600?text=No+Image',
              secondaryImage: images.length > 1 ? images[1].image_url : undefined,
            }
          })
          
          if (sortBy === 'newest') formatted.sort((a, b) => (b.id > a.id ? 1 : -1)) 
          if (sortBy === 'price-low') formatted.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price))
          if (sortBy === 'price-high') formatted.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price))
          
          setProducts(formatted)
        }
      }
      setLoading(false)
    }
    
    fetchProducts()
  }, [sortBy, categorySlug, searchQuery])

  return (
    <div className="mx-auto max-w-[1440px] px-6 md:px-16 py-12">
      <div className="mb-8">
        <h1 className="heading-section mb-4">
          {searchQuery ? `Search Results for "${searchQuery}"` : categorySlug ? `Category: ${categorySlug}` : "All Products"}
        </h1>
        <p className="text-muted">Discover our complete collection of premium essentials.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-12">
        {/* Filters Sidebar */}
        <aside className="w-full md:w-64 shrink-0 hidden md:block">
          <div className="sticky top-[100px] flex flex-col gap-8">
            <div>
              <h3 className="font-bold text-foreground mb-4">Categories</h3>
              <p className="text-sm text-muted">Use the navigation menu to browse specific categories.</p>
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-4">Price Range</h3>
              <input type="range" className="w-full accent-accent" />
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="mb-6 flex items-center justify-between">
            <span className="text-sm text-muted">{products.length} products</span>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted">Sort by:</span>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-sm font-medium outline-none cursor-pointer"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20 text-muted">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="flex justify-center py-20 text-muted">No products found for this filter.</div>
          ) : (
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-3">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
          
          {products.length > 0 && (
            <div className="mt-16 flex justify-center">
              <Button variant="outline" size="lg">Load More</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ProductListingPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center">Loading...</div>}>
      <ProductListings />
    </Suspense>
  )
}
