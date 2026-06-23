"use client";

import { useState } from "react";
import { trackOrder } from "@/app/actions/track";
import { Button } from "@/components/ui/button";
import { Package, Truck, CheckCircle2, Clock, XCircle, Search, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId || !email) return;

    setLoading(true);
    setError("");
    setOrder(null);

    const result = await trackOrder(orderId, email);

    if (result.success) {
      setOrder(result.order);
    } else {
      setError(result.error || "Failed to track order");
    }

    setLoading(false);
  };

  const getStatusStep = (status: string) => {
    switch (status) {
      case 'pending': return 1;
      case 'processing': return 2;
      case 'shipped': return 3;
      case 'delivered': return 4;
      case 'cancelled': return -1;
      default: return 0;
    }
  };

  const step = order ? getStatusStep(order.status) : 0;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16 md:py-24">
      <div className="text-center mb-12">
        <h1 className="heading-section mb-4">Track Your Order</h1>
        <p className="text-muted max-w-xl mx-auto">
          Enter your Order ID and the email address used during checkout to see the current status of your package.
        </p>
      </div>

      <div className="bg-secondary/30 border border-muted rounded-2xl p-6 md:p-8 mb-12 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Order ID</label>
            <input 
              type="text" 
              required
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
              className="w-full p-3 bg-background border border-muted rounded-md focus:border-accent focus:outline-none"
            />
            <p className="text-xs text-muted mt-1">You can find this in your confirmation email.</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Email Address</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full p-3 bg-background border border-muted rounded-md focus:border-accent focus:outline-none"
            />
          </div>
          <Button type="submit" variant="primary" size="lg" disabled={loading} className="w-full">
            {loading ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Locating Order...</> : <><Search className="mr-2 h-5 w-5" /> Track Order</>}
          </Button>
        </form>
        
        {error && (
          <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-md text-sm text-center font-medium">
            {error}
          </div>
        )}
      </div>

      {order && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-secondary/10 border border-muted rounded-2xl p-6 md:p-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 pb-6 border-b border-muted">
              <div>
                <h2 className="text-2xl font-bold mb-1">Order Details</h2>
                <p className="text-muted text-sm">Placed on {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              <div className="mt-4 md:mt-0 text-right">
                <span className="text-sm text-muted">Total Amount</span>
                <p className="text-xl font-bold text-foreground">₹{order.total.toFixed(2)}</p>
              </div>
            </div>

            {/* Visual Timeline */}
            <div className="mb-12 overflow-x-auto pb-4">
              {order.status === 'cancelled' ? (
                <div className="flex flex-col items-center justify-center py-8 text-destructive">
                  <XCircle className="h-16 w-16 mb-4 opacity-80" />
                  <h3 className="text-2xl font-bold">Order Cancelled</h3>
                  <p className="text-muted/80 mt-2 text-foreground">This order has been cancelled and will not be shipped.</p>
                </div>
              ) : (
                <div className="flex items-center justify-between min-w-[600px] relative">
                  {/* Progress Bar Background */}
                  <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -translate-y-1/2 z-0"></div>
                  
                  {/* Active Progress Bar */}
                  <div 
                    className="absolute top-1/2 left-0 h-1 bg-accent -translate-y-1/2 z-0 transition-all duration-1000"
                    style={{ width: `${((step - 1) / 3) * 100}%` }}
                  ></div>

                  {/* Steps */}
                  {[
                    { title: "Order Placed", icon: Clock, num: 1 },
                    { title: "Processing", icon: Package, num: 2 },
                    { title: "Shipped", icon: Truck, num: 3 },
                    { title: "Delivered", icon: CheckCircle2, num: 4 },
                  ].map((s) => {
                    const isActive = step >= s.num;
                    const Icon = s.icon;
                    return (
                      <div key={s.num} className="relative z-10 flex flex-col items-center bg-transparent">
                        <div className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center border-4 border-background transition-colors duration-500",
                          isActive ? "bg-accent text-white" : "bg-muted text-muted-foreground"
                        )}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className={cn(
                          "mt-3 text-sm font-bold transition-colors duration-500",
                          isActive ? "text-foreground" : "text-muted"
                        )}>
                          {s.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Order Items */}
            <div>
              <h3 className="text-lg font-bold mb-4">Items in this shipment</h3>
              <div className="flex flex-col gap-3">
                {order.order_items?.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center p-4 bg-background border border-muted rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 bg-secondary rounded flex items-center justify-center shrink-0">
                        <Package className="h-5 w-5 text-muted" />
                      </div>
                      <div>
                        <p className="font-bold text-sm line-clamp-1">{item.title}</p>
                        <p className="text-xs text-muted">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-bold text-sm shrink-0 pl-4">₹{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
