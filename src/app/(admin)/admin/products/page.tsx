"use client";

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Search, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import Image from "next/image"

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("All Status")

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true)
      const { data } = await supabase
        .from('products')
        .select(`
          id, title, slug, sku, stock_quantity, price, status,
          product_images ( image_url, sort_order )
        `)
        .order('created_at', { ascending: false })
      
      if (data) {
        setProducts(data.map(p => {
          const images = p.product_images?.sort((a: any, b: any) => a.sort_order - b.sort_order) || []
          return {
            ...p,
            image: images.length > 0 ? images[0].image_url : 'https://placehold.co/100x100?text=No+Image'
          }
        }))
      }
      setLoading(false)
    }
    fetchProducts()
  }, [])

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesStatus = statusFilter === "All Status" || 
                          (statusFilter === "Active" && p.status === 'active') ||
                          (statusFilter === "Draft" && p.status === 'draft')
    return matchesSearch && matchesStatus
  })

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product? This action cannot be undone.")) return;

    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      
      setProducts(current => current.filter(p => p.id !== id));
    } catch (err: any) {
      alert("Error deleting product: " + err.message);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Products</h1>
        <Link href="/admin/products/new">
          <Button variant="primary" className="gap-2">
            <Plus className="h-4 w-4" /> Add Product
          </Button>
        </Link>
      </div>

      <div className="rounded-xl border border-muted bg-background shadow-sm overflow-hidden">
        <div className="p-4 border-b border-muted flex gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input 
              type="text" 
              placeholder="Search by title or SKU..." 
              className="w-full pl-10 pr-4 py-2 rounded-md border border-muted text-sm outline-none focus:border-accent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="border border-muted rounded-md text-sm px-4 outline-none"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Draft</option>
          </select>
        </div>
        
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted bg-secondary/50 border-b border-muted">
            <tr>
              <th className="px-6 py-3 font-medium">Product</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Inventory</th>
              <th className="px-6 py-3 font-medium">Price</th>
              <th className="px-6 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-muted">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted">Loading products...</td>
              </tr>
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted">No products found.</td>
              </tr>
            ) : filteredProducts.map((product) => (
              <tr key={product.id} className="hover:bg-secondary/30 group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="relative h-12 w-12 rounded overflow-hidden bg-secondary shrink-0">
                      <Image src={product.image} alt="" fill className="object-cover" />
                    </div>
                    <div>
                      <p className="font-bold">{product.title}</p>
                      <p className="text-xs text-muted">SKU: {product.sku || 'N/A'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {product.status === 'active' ? 'Active' : 'Draft'}
                  </span>
                </td>
                <td className="px-6 py-4">{product.stock_quantity} in stock</td>
                <td className="px-6 py-4 font-medium">₹{product.price.toFixed(2)}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={`/admin/products/new?edit=${product.id}`}>
                      <button className="p-2 text-muted hover:text-accent transition-colors" title="Edit">
                        <Edit className="h-4 w-4" />
                      </button>
                    </Link>
                    <button 
                      onClick={() => handleDeleteProduct(product.id)}
                      className="p-2 text-muted hover:text-destructive transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
