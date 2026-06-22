"use client";

import { useState, useEffect } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true })
      
      if (data) {
        setCategories(data)
      }
      setLoading(false)
    }
    fetchCategories()
  }, [])

  return (
    <div className="mx-auto max-w-[1440px] px-6 md:px-16 py-12">
      <h1 className="heading-section mb-8 text-center">Shop by Category</h1>
      
      {loading ? (
        <div className="text-center py-20 text-muted">Loading categories...</div>
      ) : categories.length === 0 ? (
        <div className="text-center py-20 text-muted">No categories found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/products?category=${cat.slug}`} className="group relative h-96 overflow-hidden rounded-xl block">
              <div className="absolute inset-0 bg-black/30 z-10 group-hover:bg-black/40 transition-colors" />
              <img 
                src={cat.image_url || 'https://placehold.co/800x800?text=Category'} 
                alt={cat.name} 
                className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" 
              />
              <div className="absolute inset-0 z-20 flex items-center justify-center">
                <h2 className="text-2xl font-serif font-bold text-white tracking-wider">{cat.name}</h2>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
