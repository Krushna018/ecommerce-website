"use server";

import { createClient } from "@supabase/supabase-js";

// Initialize Supabase client with the Service Role Key to bypass RLS for tracking
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function trackOrder(orderId: string, email: string) {
  try {
    // 1. Verify if orderId is a valid UUID to prevent query errors
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);
    
    let query = supabaseAdmin
      .from("orders")
      .select(`
        id, 
        status, 
        created_at, 
        total,
        order_items(title, quantity, price)
      `)
      .eq('customer_email', email.trim());
      
    if (isUUID) {
      query = query.eq('id', orderId.trim());
    } else {
      // If there is an order_number column or similar
      return { success: false, error: "Invalid Order ID format. Please use the ID provided in your receipt." };
    }

    const { data: order, error } = await query.single();

    if (error || !order) {
      return { 
        success: false, 
        error: "Order not found. Please check your Order ID and Email Address." 
      };
    }

    return { 
      success: true, 
      order 
    };
  } catch (error: any) {
    console.error("Tracking Error:", error);
    return { success: false, error: "Failed to track order. Please try again later." };
  }
}
