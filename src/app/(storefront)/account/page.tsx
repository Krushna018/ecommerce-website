"use client";

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { LogOut, Package, User, Settings, ChevronRight, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { getUserOrders } from "@/app/actions/get-orders"

export default function AccountPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("profile")
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
        
      setProfile(profile)

      const userOrders = await getUserOrders(user.id)
      if (userOrders) setOrders(userOrders)

      setLoading(false)
    }
    checkUser()
  }, [router])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return <div className="py-32 text-center text-muted">Loading account details...</div>
  }

  return (
    <div className="mx-auto max-w-[1440px] px-6 md:px-16 py-12">
      
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-foreground mb-2">My Account</h1>
        <p className="text-muted text-lg">Manage your profile and security settings.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-72 shrink-0 flex flex-col gap-6">
          <div className="rounded-2xl border border-muted bg-background p-4 shadow-sm">
            <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-4 px-4 pt-2">Account Menu</h3>
            <nav className="flex flex-col gap-1">
              <button
                onClick={() => setActiveTab("profile")}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === "profile" 
                    ? "bg-foreground text-background" 
                    : "text-foreground hover:bg-secondary"
                }`}
              >
                <User className="h-5 w-5" />
                Profile
              </button>
              <button
                onClick={() => setActiveTab("orders")}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === "orders" 
                    ? "bg-foreground text-background" 
                    : "text-foreground hover:bg-secondary"
                }`}
              >
                <Package className="h-5 w-5" />
                Order History
              </button>
              
              <div className="h-px bg-muted my-2 mx-4"></div>

              {profile?.role === 'admin' && (
                <Link href="/admin">
                  <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-accent transition-colors hover:bg-accent/10">
                    <ShieldCheck className="h-5 w-5" />
                    Admin Dashboard
                  </button>
                </Link>
              )}
              
              <button 
                onClick={handleSignOut} 
                className="flex items-center gap-3 w-full rounded-xl px-4 py-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
              >
                <LogOut className="h-5 w-5" />
                Sign out
              </button>
            </nav>
          </div>
          
          <div className="rounded-2xl bg-secondary/50 p-6 shadow-sm">
            <h3 className="font-bold text-foreground mb-2">Need help?</h3>
            <p className="text-sm text-muted mb-4 leading-relaxed">
              Our support team is available 24/7 to help you with your orders and account.
            </p>
            <Link href="/contact" className="text-sm font-bold text-foreground flex items-center hover:text-accent transition-colors">
              Contact Support <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {activeTab === "profile" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className="text-2xl font-bold mb-6">Profile Details</h2>
              
              <div className="rounded-3xl border border-muted bg-background overflow-hidden shadow-sm">
                <div className="p-8 md:p-10">
                  <div className="flex items-center gap-6 mb-10">
                    <div className="w-24 h-24 bg-foreground rounded-2xl flex items-center justify-center text-background shrink-0">
                      <User size={40} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-foreground mb-1">
                        {profile?.full_name || user?.email?.split('@')[0]}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-muted font-medium">
                        <ShieldCheck size={16} className="text-green-500" /> Verified Account
                      </div>
                    </div>
                  </div>
                  
                  <div className="h-px bg-muted mb-10" />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-y-10 gap-x-8">
                    <div className="flex flex-col gap-1">
                      <p className="text-xs font-bold text-muted uppercase tracking-wider">Email Address</p>
                      <p className="font-medium text-foreground">{user?.email}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      <p className="text-xs font-bold text-muted uppercase tracking-wider">Member Since</p>
                      <p className="font-medium text-foreground">
                        {new Date(user?.created_at || Date.now()).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <div className="flex flex-col gap-1">
                      <p className="text-xs font-bold text-muted uppercase tracking-wider">Phone Number</p>
                      <p className="font-medium text-muted italic">Not provided</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      <p className="text-xs font-bold text-muted uppercase tracking-wider">Country / Region</p>
                      <p className="font-medium text-foreground">Worldwide</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-secondary/50 p-6 md:px-10 flex justify-end border-t border-muted">
                  <Button className="bg-foreground text-background hover:bg-foreground/90 rounded-xl px-6 py-6 h-auto flex items-center gap-2 font-bold shadow-md">
                    <Settings size={18} /> Update Profile
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "orders" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className="text-2xl font-bold mb-6">Order History</h2>
              {orders.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-muted p-16 text-center text-muted bg-secondary/10">
                   <Package className="h-12 w-12 mx-auto mb-4 text-muted/50" />
                   <p className="font-medium text-lg text-foreground mb-1">No orders yet</p>
                   <p>You haven't placed any orders yet.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {orders.map(order => (
                    <div key={order.id} className="border border-muted rounded-2xl p-6 bg-background shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex flex-col sm:flex-row justify-between mb-4 pb-4 border-b border-muted">
                        <div>
                          <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">Order Placed</p>
                          <p className="font-bold">{new Date(order.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="mt-4 sm:mt-0">
                          <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">Total</p>
                          <p className="font-bold">₹{order.total.toFixed(2)}</p>
                        </div>
                        <div className="mt-4 sm:mt-0 max-w-[200px]">
                          <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">Order ID</p>
                          <p className="font-mono text-xs font-medium break-all bg-secondary/50 px-2 py-1 rounded" title={order.id}>
                            {order.id}
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold capitalize ${
                            order.status === 'delivered' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {order.status}
                          </span>
                          <p className="text-sm text-muted mt-2">Payment: {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Credit Card'}</p>
                        </div>
                      </div>

                      {/* Order Items */}
                      {order.order_items && order.order_items.length > 0 ? (
                        <div className="flex flex-col gap-4 border-t border-muted pt-6">
                          <h4 className="text-sm font-bold">Items in your order</h4>
                          {order.order_items.map((item: any) => (
                            <div key={item.id} className="flex items-center gap-4">
                              <div className="h-16 w-16 shrink-0 rounded-lg bg-secondary overflow-hidden border border-muted relative">
                                {item.products?.product_images?.[0]?.image_url ? (
                                  <img src={item.products.product_images[0].image_url} alt={item.title} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-xs text-muted text-center p-1">No Image</div>
                                )}
                              </div>
                              <div className="flex-1">
                                <h5 className="font-medium text-sm line-clamp-1">{item.title}</h5>
                                <p className="text-xs text-muted mt-1">Qty: {item.quantity}</p>
                              </div>
                              <div className="font-bold text-sm">
                                ₹{(item.price * item.quantity).toFixed(2)}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-4 border-t border-muted pt-6">
                          <p className="text-sm text-muted">Item details are not available for this order.</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

        </main>
      </div>
    </div>
  )
}
