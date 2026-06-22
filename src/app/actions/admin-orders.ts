"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

// Initialize Supabase Admin Client
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function getAdminOrderById(orderId: string) {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .select(`
      *,
      order_items (
        *,
        products (
          product_images (
            image_url
          )
        )
      )
    `)
    .eq('id', orderId)
    .single();

  if (error) {
    console.error("Error fetching order:", error);
    return { success: false, error: error.message };
  }
  
  return { success: true, order: data };
}

export async function updateOrderStatus(orderId: string, statusType: 'payment_status' | 'status', newValue: string) {
  const { error } = await supabaseAdmin
    .from('orders')
    .update({ [statusType]: newValue })
    .eq('id', orderId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${orderId}`);
  
  return { success: true };
}
