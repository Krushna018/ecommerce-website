"use client";

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"
import { Plus, Search, MoreHorizontal, Tag, Loader2, Upload, Trash2, X, Edit } from "lucide-react"
import { supabase } from "@/lib/supabase"
import Image from "next/image"

export default function AdminCategories() {
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ name: "", slug: "", description: "", imageUrl: "" })
  const [imageFile, setImageFile] = useState<File | null>(null)

  useEffect(() => {
    fetchCategories()
  }, [])

  async function fetchCategories() {
    setLoading(true)
    // Fetch categories and count products
    const { data, error } = await supabase
      .from('categories')
      .select('*, products(count)')
      .order('sort_order', { ascending: true })
    
    if (data) {
      setCategories(data.map(c => ({
        ...c,
        productsCount: c.products[0].count
      })))
    }
    setLoading(false)
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
    setFormData({ ...formData, name, slug })
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0])
      // Create local preview
      const previewUrl = URL.createObjectURL(e.target.files[0])
      setFormData(prev => ({ ...prev, imageUrl: previewUrl }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      let finalImageUrl = formData.imageUrl

      // Upload image if selected
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `categories/${Date.now()}.${fileExt}`
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, imageFile)
          
        if (uploadError) throw uploadError

        const { data: publicUrlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName)
          
        finalImageUrl = publicUrlData.publicUrl
      }

      if (editingId) {
        const { error } = await supabase
          .from('categories')
          .update({
            name: formData.name,
            slug: formData.slug,
            description: formData.description,
            image_url: finalImageUrl
          })
          .eq('id', editingId)
          
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('categories')
          .insert({
            name: formData.name,
            slug: formData.slug,
            description: formData.description,
            image_url: finalImageUrl
          })
          
        if (error) throw error
      }

      setIsModalOpen(false)
      setEditingId(null)
      setFormData({ name: "", slug: "", description: "", imageUrl: "" })
      setImageFile(null)
      fetchCategories() // Refresh list

    } catch (err: any) {
      alert("Error saving category: " + err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const openEditModal = (cat: any) => {
    setEditingId(cat.id)
    setFormData({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      imageUrl: cat.image_url || ""
    })
    setImageFile(null)
    setIsModalOpen(true)
  }

  const deleteCategory = async (id: string) => {
    if (confirm("Are you sure you want to delete this category?")) {
      const { error } = await supabase.from('categories').delete().eq('id', id)
      if (error) alert(error.message)
      else fetchCategories()
    }
  }

  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Categories</h1>
        <Button variant="primary" className="gap-2" onClick={() => {
          setEditingId(null)
          setFormData({ name: "", slug: "", description: "", imageUrl: "" })
          setImageFile(null)
          setIsModalOpen(true)
        }}>
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      <div className="rounded-xl border border-muted bg-background shadow-sm overflow-hidden">
        <div className="p-4 border-b border-muted flex items-center justify-between bg-secondary/30">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input 
              type="text" 
              placeholder="Search categories..." 
              className="w-full rounded-md border border-muted bg-background pl-10 pr-4 py-2 text-sm outline-none focus:border-accent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase bg-secondary/50 text-muted border-b border-muted">
            <tr>
              <th className="px-6 py-4 font-semibold">Category</th>
              <th className="px-6 py-4 font-semibold">Slug</th>
              <th className="px-6 py-4 font-semibold">Products Count</th>
              <th className="px-6 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-muted">
            {loading ? (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-muted">Loading categories...</td></tr>
            ) : filteredCategories.length === 0 ? (
               <tr><td colSpan={4} className="px-6 py-8 text-center text-muted">No categories found.</td></tr>
            ) : filteredCategories.map((cat) => (
              <tr key={cat.id} className="group hover:bg-secondary/20 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 rounded-md bg-secondary border border-muted flex items-center justify-center text-muted overflow-hidden shrink-0">
                      {cat.image_url ? (
                        <Image src={cat.image_url} alt={cat.name} fill className="object-cover" />
                      ) : (
                        <Tag className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <span className="font-bold text-foreground block">{cat.name}</span>
                      <span className="text-xs text-muted truncate max-w-[200px] block">{cat.description}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-muted">/{cat.slug}</td>
                <td className="px-6 py-4">{cat.productsCount} products</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEditModal(cat)} className="p-2 text-muted hover:text-accent rounded-md transition-all" title="Edit">
                      <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => deleteCategory(cat.id)} className="p-2 text-muted hover:text-destructive rounded-md transition-all" title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => {
        if (!isSubmitting) {
          setIsModalOpen(false)
          setEditingId(null)
          setFormData({ name: "", slug: "", description: "", imageUrl: "" })
          setImageFile(null)
        }
      }}>
        <div>
          <h2 className="text-xl font-bold mb-6">{editingId ? "Edit Category" : "Add New Category"}</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input 
              label="Category Name" 
              value={formData.name} 
              onChange={handleNameChange} 
              required 
            />
            <Input 
              label="URL Slug" 
              value={formData.slug} 
              onChange={(e) => setFormData({...formData, slug: e.target.value})} 
              required 
            />
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-foreground">Description</label>
              <textarea 
                className="w-full rounded-md border border-muted bg-background px-4 py-3 text-sm outline-none focus:border-accent resize-none h-24"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-foreground">Cover Image</label>
              {formData.imageUrl ? (
                <div className="relative h-32 w-full rounded-md border border-muted overflow-hidden bg-secondary">
                  <Image src={formData.imageUrl} alt="Preview" fill className="object-cover" />
                  <button 
                    type="button"
                    onClick={() => { setFormData({...formData, imageUrl: ""}); setImageFile(null); }}
                    className="absolute top-2 right-2 bg-black/50 hover:bg-black/80 text-white p-1.5 rounded-md transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-muted bg-secondary/20 transition-colors hover:bg-secondary/40">
                  <Upload className="h-6 w-6 text-muted" />
                  <span className="text-sm font-medium text-muted">Click to upload category image</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-muted">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : "Save Category"}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  )
}
