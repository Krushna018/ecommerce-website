"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    setOrderId(searchParams.get("orderId"));
  }, [searchParams]);

  return (
    <div className="mx-auto max-w-[1440px] px-6 md:px-16 py-20 flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="mb-8 relative">
        <div className="absolute inset-0 bg-accent/20 blur-3xl rounded-full scale-150 animate-pulse" />
        <CheckCircle2 className="relative z-10 w-24 h-24 text-accent" />
      </div>
      
      <h1 className="heading-section mb-4">Order Confirmed!</h1>
      <p className="text-xl text-muted mb-8 max-w-lg">
        Thank you for your purchase. Your order has been successfully placed and is now being processed.
      </p>

      {orderId && (
        <div className="bg-secondary/50 border border-muted rounded-xl p-6 mb-10 w-full max-w-md">
          <p className="text-sm text-muted mb-1">Order Number</p>
          <p className="font-mono text-lg font-bold">{orderId}</p>
        </div>
      )}

      <div className="flex gap-4">
        <Link href="/products">
          <Button variant="primary" size="lg" className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" /> Continue Shopping
          </Button>
        </Link>
        <Link href="/account">
          <Button variant="outline" size="lg">
            View Orders
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-muted">Loading checkout details...</div>}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
