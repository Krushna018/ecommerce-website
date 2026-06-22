"use client";

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Search, Trash2, Ticket, Pencil } from "lucide-react"
import { Modal } from "@/components/ui/modal"
import { supabase } from "@/lib/supabase"

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(false)
  
  // Form State
  const [code, setCode] = useState("")
  const [type, setType] = useState("percentage")
  const [value, setValue] = useState("")
  const [isActive, setIsActive] = useState(true)

  // Edit Form State
  const [editId, setEditId] = useState("")
  const [editCode, setEditCode] = useState("")
  const [editType, setEditType] = useState("percentage")
  const [editValue, setEditValue] = useState("")
  const [editIsActive, setEditIsActive] = useState(true)

  useEffect(() => {
    fetchCoupons()
  }, [])

  const fetchCoupons = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false })
      
    if (data) setCoupons(data)
    setLoading(false)
  }

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true)
    
    try {
      const { data, error } = await supabase
        .from('coupons')
        .insert({
          code: code.toUpperCase(),
          type,
          value: parseFloat(value),
          is_active: isActive
        })
        .select()
        .single()
        
      if (error) throw error;
      
      setCoupons([data, ...coupons]);
      setIsModalOpen(false);
      // Reset form
      setCode("");
      setValue("");
      setType("percentage");
      setIsActive(true);
      
    } catch (err: any) {
      alert("Error creating coupon: " + err.message)
    } finally {
      setCreating(false)
    }
  }

  const handleDeleteCoupon = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this coupon?")) return;
    
    try {
      const { error } = await supabase.from('coupons').delete().eq('id', id);
      if (error) throw error;
      setCoupons(current => current.filter(c => c.id !== id));
    } catch (err: any) {
      alert("Error deleting coupon: " + err.message);
    }
  }

  const openEditModal = (coupon: any) => {
    setEditId(coupon.id)
    setEditCode(coupon.code)
    setEditType(coupon.type)
    setEditValue(String(coupon.value))
    setEditIsActive(coupon.is_active)
    setIsEditModalOpen(true)
  }

  const handleEditCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditing(true)
    
    try {
      const { data, error } = await supabase
        .from('coupons')
        .update({
          code: editCode.toUpperCase(),
          type: editType,
          value: parseFloat(editValue),
          is_active: editIsActive
        })
        .eq('id', editId)
        .select()
        .single()
        
      if (error) throw error;
      
      setCoupons(current => current.map(c => c.id === editId ? data : c));
      setIsEditModalOpen(false);
      
    } catch (err: any) {
      alert("Error updating coupon: " + err.message)
    } finally {
      setEditing(false)
    }
  }

  const filteredCoupons = coupons.filter(c => 
    c.code.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Coupons & Discounts</h1>
        <Button onClick={() => setIsModalOpen(true)} variant="primary" className="gap-2">
          <Plus className="h-4 w-4" /> Create Coupon
        </Button>
      </div>

      <div className="rounded-xl border border-muted bg-background shadow-sm overflow-hidden">
        <div className="p-4 border-b border-muted flex items-center justify-between bg-secondary/30">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input 
              type="text" 
              placeholder="Search coupons..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-md border border-muted bg-background pl-10 pr-4 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
        </div>
        
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase bg-secondary/50 text-muted border-b border-muted">
            <tr>
              <th className="px-6 py-4 font-semibold">Code</th>
              <th className="px-6 py-4 font-semibold">Type</th>
              <th className="px-6 py-4 font-semibold">Value</th>
              <th className="px-6 py-4 font-semibold">Usage</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-muted">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-muted">Loading coupons...</td>
              </tr>
            ) : filteredCoupons.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-muted">No coupons found.</td>
              </tr>
            ) : filteredCoupons.map((coupon) => (
              <tr key={coupon.id} className="group hover:bg-secondary/20 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                      <Ticket className="h-4 w-4" />
                    </div>
                    <span className="font-bold text-foreground font-mono">{coupon.code}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-muted capitalize">{coupon.type}</td>
                <td className="px-6 py-4 font-bold">
                  {coupon.type === 'percentage' ? `${coupon.value}%` : `₹${coupon.value.toFixed(2)}`}
                </td>
                <td className="px-6 py-4">{coupon.times_used} / {coupon.usage_limit || '∞'}</td>
                <td className="px-6 py-4">
                  {coupon.is_active ? (
                    <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                      Disabled
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button 
                      onClick={() => openEditModal(coupon)}
                      className="p-2 text-muted hover:text-accent opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Edit Coupon"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteCoupon(coupon.id)}
                      className="p-2 text-muted hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete Coupon"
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <div className="mb-6">
          <h2 className="text-xl font-bold">Create New Coupon</h2>
          <p className="text-sm text-muted">Add a new discount code for your customers.</p>
        </div>
        
        <form onSubmit={handleCreateCoupon} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Coupon Code</label>
            <input 
              required
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. SUMMER20"
              className="w-full rounded-md border border-muted px-4 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Discount Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-md border border-muted px-4 py-2 text-sm outline-none focus:border-accent"
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Discount Value</label>
              <input 
                required
                type="number"
                min="0"
                step="0.01"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={type === 'percentage' ? "e.g. 20" : "e.g. 100"}
                className="w-full rounded-md border border-muted px-4 py-2 text-sm outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <input 
              type="checkbox" 
              id="isActive"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-muted text-accent focus:ring-accent"
            />
            <label htmlFor="isActive" className="text-sm font-medium">Coupon is active immediately</label>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={creating}>
              {creating ? "Creating..." : "Create Coupon"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Coupon Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)}>
        <div className="mb-6">
          <h2 className="text-xl font-bold">Edit Coupon</h2>
          <p className="text-sm text-muted">Update the details of this coupon.</p>
        </div>
        
        <form onSubmit={handleEditCoupon} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Coupon Code</label>
            <input 
              required
              type="text"
              value={editCode}
              onChange={(e) => setEditCode(e.target.value.toUpperCase())}
              placeholder="e.g. SUMMER20"
              className="w-full rounded-md border border-muted px-4 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Discount Type</label>
              <select
                value={editType}
                onChange={(e) => setEditType(e.target.value)}
                className="w-full rounded-md border border-muted px-4 py-2 text-sm outline-none focus:border-accent"
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Discount Value</label>
              <input 
                required
                type="number"
                min="0"
                step="0.01"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                placeholder={editType === 'percentage' ? "e.g. 20" : "e.g. 100"}
                className="w-full rounded-md border border-muted px-4 py-2 text-sm outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <input 
              type="checkbox" 
              id="editIsActive"
              checked={editIsActive}
              onChange={(e) => setEditIsActive(e.target.checked)}
              className="rounded border-muted text-accent focus:ring-accent"
            />
            <label htmlFor="editIsActive" className="text-sm font-medium">Coupon is active</label>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={editing}>
              {editing ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
