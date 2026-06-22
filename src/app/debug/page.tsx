import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export default async function DebugPage() {
  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data, error } = await supabaseAdmin
    .from('orders')
    .select(`
      *,
      order_items (
        *,
        products (
          images
        )
      )
    `);

  return <pre>{JSON.stringify({ data, error }, null, 2)}</pre>;
}
