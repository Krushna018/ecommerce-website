"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button"
import { Package, Truck, CreditCard, ChevronLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { getAdminOrderById, updateOrderStatus } from "@/app/actions/admin-orders"

export default function OrderDetailsPage({ params }: { params: { id: string } }) {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function fetchOrder() {
      const result = await getAdminOrderById(params.id);
      if (result.success) {
        setOrder(result.order);
      }
      setLoading(false);
    }
    fetchOrder();
  }, [params.id]);

  const handleStatusChange = async (type: 'payment_status' | 'status', value: string) => {
    setUpdating(true);
    const result = await updateOrderStatus(order.id, type, value);
    if (result.success) {
      setOrder({ ...order, [type]: value });
    } else {
      alert("Failed to update status: " + result.error);
    }
    setUpdating(false);
  };

  if (loading) {
    return <div className="p-12 text-center text-muted">Loading order details...</div>;
  }

  if (!order) {
    return <div className="p-12 text-center text-destructive">Order not found.</div>;
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <Link href="/admin/orders" className="flex items-center gap-2 text-sm text-muted hover:text-foreground w-fit transition-colors">
          <ChevronLeft className="h-4 w-4" /> Back to Orders
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-4">
              Order #{order.id.split('-')[0].toUpperCase()}
              
              <select 
                value={order.payment_status} 
                onChange={(e) => handleStatusChange('payment_status', e.target.value)}
                disabled={updating}
                className={`text-xs font-medium px-2.5 py-1 rounded-full outline-none border cursor-pointer ${
                  order.payment_status === 'paid' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                }`}
              >
                <option value="pending">Payment: Pending</option>
                <option value="paid">Payment: Paid</option>
                <option value="refunded">Payment: Refunded</option>
                <option value="failed">Payment: Failed</option>
              </select>

              <select 
                value={order.status} 
                onChange={(e) => handleStatusChange('status', e.target.value)}
                disabled={updating}
                className={`text-xs font-medium px-2.5 py-1 rounded-full outline-none border cursor-pointer ${
                  order.status === 'delivered' ? 'bg-green-100 text-green-800 border-green-200' : 
                  order.status === 'shipped' ? 'bg-blue-100 text-blue-800 border-blue-200' : 
                  order.status === 'cancelled' ? 'bg-red-100 text-red-800 border-red-200' :
                  'bg-yellow-100 text-yellow-800 border-yellow-200'
                }`}
              >
                <option value="pending">Fulfillment: Pending</option>
                <option value="processing">Fulfillment: Processing</option>
                <option value="shipped">Fulfillment: Shipped</option>
                <option value="delivered">Fulfillment: Delivered</option>
                <option value="cancelled">Fulfillment: Cancelled</option>
              </select>
              
              {updating && <Loader2 className="w-4 h-4 animate-spin text-muted" />}
            </h1>
            <p className="text-muted mt-2">
              Placed on {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-4">
            <Button variant="outline">Print Invoice</Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-8">
          {/* Items */}
          <div className="rounded-xl border border-muted bg-background shadow-sm overflow-hidden">
            <div className="p-6 border-b border-muted">
              <h2 className="font-bold text-lg flex items-center gap-2"><Package className="h-5 w-5" /> Items</h2>
            </div>
            <div className="p-6 flex flex-col gap-6">
              {order.order_items && order.order_items.length > 0 ? (
                order.order_items.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded bg-secondary shrink-0 border border-muted relative overflow-hidden">
                        {item.products?.product_images?.[0]?.image_url ? (
                          <img src={item.products.product_images[0].image_url} alt={item.title} className="w-full h-full object-cover" />
                        ) : (
                           <div className="w-full h-full flex items-center justify-center text-[10px] text-muted text-center p-1">No Image</div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-foreground line-clamp-1">{item.title}</p>
                        <p className="text-sm text-muted">
                           {item.variant_options?.color && `Color: ${item.variant_options.color}`}
                           {item.variant_options?.size && `, Size: ${item.variant_options.size}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-medium text-sm text-muted">₹{item.price.toFixed(2)} x {item.quantity}</p>
                      <p className="font-bold mt-1">₹{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted py-4">No item details available.</div>
              )}
            </div>
            <div className="bg-secondary/30 p-6 border-t border-muted">
              <div className="flex justify-end w-full">
                <div className="w-64 flex flex-col gap-2 text-sm">
                  <div className="flex justify-between text-muted"><span>Subtotal</span><span>₹{order.subtotal?.toFixed(2) || '0.00'}</span></div>
                  {order.discount > 0 && (
                     <div className="flex justify-between text-accent"><span>Discount</span><span>-₹{order.discount?.toFixed(2) || '0.00'}</span></div>
                  )}
                  <div className="flex justify-between text-muted"><span>Shipping</span><span>Free</span></div>
                  <div className="flex justify-between font-bold text-lg text-foreground pt-4 border-t border-muted mt-2">
                    <span>Total</span><span>₹{order.total?.toFixed(2) || '0.00'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="flex flex-col gap-8">
          <div className="rounded-xl border border-muted bg-background p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-bold text-lg">Customer</h2>
            <div>
              <p className="font-medium">{order.customer_name}</p>
              <p className="text-sm text-muted">{order.customer_email}</p>
            </div>
          </div>

          <div className="rounded-xl border border-muted bg-background p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-bold text-lg flex items-center gap-2"><Truck className="h-5 w-5" /> Shipping Address</h2>
            <div className="text-sm text-muted">
              <p>{order.shipping_address?.address || 'N/A'}</p>
              <p>{order.shipping_address?.city || 'N/A'}, {order.shipping_address?.state || 'N/A'} {order.shipping_address?.zip || ''}</p>
              <p>{order.shipping_address?.country || 'N/A'}</p>
            </div>
          </div>

          <div className="rounded-xl border border-muted bg-background p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-bold text-lg flex items-center gap-2"><CreditCard className="h-5 w-5" /> Payment</h2>
            <div className="text-sm text-muted capitalize">
              <p className="font-medium">{order.payment_method === 'cod' ? 'Cash on Delivery' : 'Credit Card'}</p>
              <p className="mt-2">Payment Status:</p>
              <p className={`font-mono text-xs mt-1 ${order.payment_status === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                {order.payment_status?.toUpperCase()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
