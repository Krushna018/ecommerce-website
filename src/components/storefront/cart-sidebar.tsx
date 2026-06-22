"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "./cart-context";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function CartSidebar() {
  const { isCartOpen, setIsCartOpen, items, updateQuantity, removeItem, subtotal } = useCart();
  const router = useRouter();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-background shadow-2xl border-l border-white/10"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-muted p-6 bg-secondary/20">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                Your Cart
              </h2>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="rounded-full p-2 hover:bg-secondary transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center gap-4">
                  <div className="rounded-full bg-secondary p-6">
                    <ShoppingBag className="h-12 w-12 text-muted" />
                  </div>
                  <h3 className="text-lg font-medium">Your cart is empty</h3>
                  <p className="text-sm text-muted mb-4">Looks like you haven't added anything yet.</p>
                  <Button variant="primary" onClick={() => setIsCartOpen(false)}>
                    Continue Shopping
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      {/* Item Image */}
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md border border-muted bg-secondary">
                        <Image src={item.image} alt={item.title} fill className="object-cover" />
                      </div>

                      {/* Item Details */}
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex justify-between">
                            <h4 className="font-bold text-sm leading-tight">{item.title}</h4>
                            <button 
                              onClick={() => removeItem(item.id)}
                              className="text-muted hover:text-destructive transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="text-xs text-muted mt-1">
                            {item.variant.color && `Color: ${item.variant.color}`}
                            {item.variant.size && ` | Size: ${item.variant.size}`}
                          </p>
                        </div>

                        <div className="flex items-end justify-between mt-2">
                          <div className="flex h-8 items-center rounded-md border border-muted">
                            <button 
                              className="px-2 text-muted hover:text-foreground"
                              onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            >
                              -
                            </button>
                            <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                            <button 
                              className="px-2 text-muted hover:text-foreground"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                          <span className="font-bold text-accent">
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-muted bg-secondary/10 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-muted font-medium">Subtotal</span>
                  <span className="text-xl font-bold">₹{subtotal.toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted mb-6">Shipping, taxes, and discounts calculated at checkout.</p>
                <div className="flex flex-col gap-3">
                  <Button 
                    variant="primary" 
                    className="w-full h-12 text-lg"
                    onClick={() => {
                      setIsCartOpen(false);
                      router.push("/checkout");
                    }}
                  >
                    Checkout
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
