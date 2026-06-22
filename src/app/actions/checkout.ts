"use server";

import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

// Initialize Supabase client with the Service Role Key to bypass RLS for inserting orders
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function createOrder(data: {
  userId?: string | null;
  email: string;
  name: string;
  shippingAddress: any;
  items: any[];
  subtotal: number;
  discount: number;
  total: number;
  couponId?: string | null;
  paymentMethod: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  razorpaySignature?: string;
}) {
  try {
    // Verify Razorpay signature if payment method is razorpay
    if (data.paymentMethod === 'razorpay') {
      if (!data.razorpayPaymentId || !data.razorpayOrderId || !data.razorpaySignature) {
         throw new Error("Missing Razorpay payment details");
      }
      
      // Allow mock payments if secret key isn't set or it's a mock signature
      if (data.razorpaySignature !== 'mock_signature') {
        const secret = process.env.RAZORPAY_SECRET_KEY || "";
        const expectedSignature = crypto
          .createHmac('sha256', secret)
          .update(data.razorpayOrderId + "|" + data.razorpayPaymentId)
          .digest('hex');
          
        if (expectedSignature !== data.razorpaySignature) {
           throw new Error("Invalid payment signature");
        }
      }
    }

    // 1. Create order
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert({
        user_id: data.userId || null,
        customer_email: data.email,
        customer_name: data.name,
        shipping_address: data.shippingAddress,
        subtotal: data.subtotal,
        discount: data.discount,
        total: data.total,
        coupon_id: data.couponId || null,
        payment_method: data.paymentMethod,
        status: "processing",
        payment_status: data.paymentMethod === "cod" ? "pending" : "paid",
      })
      .select("id")
      .single();

    if (orderError) throw new Error("Failed to create order: " + orderError.message);

    // 2. Create order items
    const orderItems = [];
    for (const item of data.items) {
      // Check if item.productId is already a valid UUID
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.productId);
      
      let actualProductId = item.productId;
      if (!isUUID) {
        // It's a slug, look up the real UUID
        const { data: pData } = await supabaseAdmin
          .from('products')
          .select('id')
          .eq('slug', item.productId)
          .single();
        
        if (pData) {
          actualProductId = pData.id;
        } else {
          // If product not found, fallback to null (since product_id is nullable in schema)
          actualProductId = null;
        }
      }

      orderItems.push({
        order_id: order.id,
        product_id: actualProductId,
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        variant_options: item.variant,
      });
    }

    const { error: itemsError } = await supabaseAdmin.from("order_items").insert(orderItems);
    if (itemsError) throw new Error("Failed to create order items: " + itemsError.message);
    
    return { success: true, orderId: order.id };
  } catch (error: any) {
    console.error("Checkout Error:", error);
    return { success: false, error: error.message };
  }
}
