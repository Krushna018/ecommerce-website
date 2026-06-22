"use client";

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Upload, X } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { useRouter, useSearchParams } from "next/navigation"

type ProductMedia = {
  url: string;
  file?: File;
  isNew: boolean;
}

export function ProductForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get('edit')

  const [media, setMedia] = useState<ProductMedia[]>([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    specifications: "",
    shipping_returns: "",
    price: "",
    compareAtPrice: "",
    sku: "",
    stock: "0",
    status: "draft",
    category_id: "",
  })
  const [categories, setCategories] = useState<any[]>([])

  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase.from('categories').select('id, name').order('name')
      if (data) setCategories(data)
    }
    
    async function fetchProduct() {
      if (!editId) return
      setLoading(true)
      const { data } = await supabase
        .from('products')
        .select('*, product_images(image_url, sort_order)')
        .eq('id', editId)
        .single()
        
      if (data) {
        setFormData({
          title: data.title || "",
          description: data.description || "",
          specifications: data.specifications || "",
          shipping_returns: data.shipping_returns || "",
          price: data.price ? data.price.toString() : "",
          compareAtPrice: data.sale_price ? data.sale_price.toString() : "",
          sku: data.sku || "",
          stock: data.stock_quantity ? data.stock_quantity.toString() : "0",
          status: data.status || "draft",
          category_id: data.category_id || "",
        })
        if (data.product_images) {
          const sortedImages = data.product_images.sort((a: any, b: any) => a.sort_order - b.sort_order)
          setMedia(sortedImages.map((img: any) => ({ url: img.image_url, isNew: false })))
        }
      }
      setLoading(false)
    }

    fetchCategories()
    fetchProduct()
  }, [editId])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    
    Array.from(files).forEach(file => {
      const url = URL.createObjectURL(file)
      setMedia(prev => [...prev, { url, file, isNew: true }])
    })
  }

  const removeImage = (indexToRemove: number) => {
    setMedia(prev => prev.filter((_, index) => index !== indexToRemove))
  }

  const handleSave = async () => {
    try {
      setLoading(true)
      
      if (!formData.title || !formData.price) {
        throw new Error("Title and Price are required.")
      }

      let productId = editId
      
      const productPayload = {
        title: formData.title,
        description: formData.description,
        specifications: formData.specifications,
        shipping_returns: formData.shipping_returns,
        price: parseFloat(formData.price),
        sale_price: formData.compareAtPrice ? parseFloat(formData.compareAtPrice) : null,
        sku: formData.sku || null,
        stock_quantity: parseInt(formData.stock),
        status: formData.status,
        category_id: formData.category_id || null,
      }

      if (editId) {
        // Update existing product
        const { error } = await supabase
          .from('products')
          .update(productPayload)
          .eq('id', editId)
        if (error) throw error
      } else {
        // Insert new product
        const slug = formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
        const { data: product, error: productError } = await supabase
          .from('products')
          .insert({
            ...productPayload,
            slug: slug + '-' + Math.floor(Math.random() * 1000)
          })
          .select()
          .single()
        if (productError) throw productError
        productId = product.id
      }

      // 3. Sync Images
      if (editId) {
        // Clear existing database records
        await supabase.from('product_images').delete().eq('product_id', productId)
      }

      for (let i = 0; i < media.length; i++) {
        const item = media[i];
        let finalUrl = item.url;
        
        if (item.isNew && item.file) {
          const fileExt = item.file.name.split('.').pop()
          const fileName = `${productId}/${i}-${Date.now()}.${fileExt}`
          
          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(fileName, item.file)
            
          if (uploadError) throw uploadError
          
          const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(fileName)
          finalUrl = publicUrl;
        }

        await supabase.from('product_images').insert({
          product_id: productId,
          image_url: finalUrl,
          sort_order: i
        })
      }
      
      alert(`Product successfully ${editId ? 'updated' : 'created'}!`)
      router.push('/admin/products')
      router.refresh()
    } catch (error: any) {
      console.error(error)
      alert(error.message || "An error occurred while saving.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">
          {editId ? "Edit Product" : "Add New Product"}
        </h1>
        <div className="flex gap-4">
          <Link href="/admin/products">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button variant="primary" onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : (editId ? "Save Changes" : "Create Product")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Details */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          <div className="rounded-xl border border-muted bg-background p-6 shadow-sm flex flex-col gap-6">
            <h2 className="font-bold text-lg">General Information</h2>
            <Input 
              label="Product Title" 
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
            />
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                Description
              </label>
              <textarea 
                className="w-full min-h-[150px] rounded-md border border-muted bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent"
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})} 
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                Specifications
              </label>
              <textarea 
                className="w-full min-h-[150px] rounded-md border border-muted bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent"
                value={formData.specifications}
                onChange={e => setFormData({...formData, specifications: e.target.value})} 
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                Shipping & Returns
              </label>
              <textarea 
                className="w-full min-h-[150px] rounded-md border border-muted bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent"
                value={formData.shipping_returns}
                onChange={e => setFormData({...formData, shipping_returns: e.target.value})} 
              />
            </div>
          </div>

          {/* Media */}
          <div className="rounded-xl border border-muted bg-background p-6 shadow-sm flex flex-col gap-6">
            <h2 className="font-bold text-lg">Media</h2>
            <label className="border-2 border-dashed border-muted rounded-xl p-12 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-secondary/50 transition-colors">
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
              <Upload className="h-8 w-8 text-muted mb-4" />
              <p className="font-medium">Click to upload images</p>
              <p className="text-xs text-muted mt-1">PNG, JPG, WEBP up to 5MB</p>
            </label>
            {media.length > 0 && (
              <div className="flex gap-4 overflow-x-auto pb-2">
                {media.map((item, i) => (
                  <div key={i} className="relative h-24 w-24 rounded-md overflow-hidden shrink-0 border border-muted">
                    <img src={item.url} alt="Product" className="object-cover w-full h-full" />
                    <button 
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Settings */}
        <div className="flex flex-col gap-8">
          <div className="rounded-xl border border-muted bg-background p-6 shadow-sm flex flex-col gap-6">
            <h2 className="font-bold text-lg">Pricing & Inventory</h2>
            <Input 
              label="Price (₹)" 
              type="number" 
              value={formData.price} 
              onChange={e => setFormData({...formData, price: e.target.value})} 
            />
            <Input 
              label="Compare-at Price (₹)" 
              type="number" 
              value={formData.compareAtPrice} 
              onChange={e => setFormData({...formData, compareAtPrice: e.target.value})} 
            />
            <div className="border-t border-muted pt-6 mt-2">
              <Input 
                label="SKU" 
                value={formData.sku} 
                onChange={e => setFormData({...formData, sku: e.target.value})} 
              />
            </div>
            <Input 
              label="Quantity in Stock" 
              type="number" 
              value={formData.stock} 
              onChange={e => setFormData({...formData, stock: e.target.value})} 
            />
          </div>

          <div className="rounded-xl border border-muted bg-background p-6 shadow-sm flex flex-col gap-6">
            <h2 className="font-bold text-lg">Organization</h2>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                Status
              </label>
              <select 
                className="w-full rounded-md border border-muted bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-accent"
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value})}
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                Category
              </label>
              <select 
                className="w-full rounded-md border border-muted bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-accent"
                value={formData.category_id}
                onChange={e => setFormData({...formData, category_id: e.target.value})}
              >
                <option value="">No Category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
