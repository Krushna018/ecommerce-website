"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "./cart-context";
import { Button } from "@/components/ui/button";

export function CartDrawer() {
  const { isCartOpen, setIsCartOpen, items, updateQuantity, removeItem, subtotal } = useCart();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col bg-background shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-muted p-6">
              <h2 className="font-serif text-xl font-bold text-foreground">Your Cart</h2>
              <button
                onClick={() => setIsCartOpen(false)}
                className="text-muted hover:text-foreground transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-6 rounded-full bg-secondary p-6">
                    <ShoppingBag className="h-12 w-12 text-muted" />
                  </div>
                  <h3 className="mb-2 font-bold text-foreground">Your cart is empty</h3>
                  <p className="mb-8 text-sm text-muted">Looks like you haven't added anything yet.</p>
                  <Button onClick={() => setIsCartOpen(false)} className="w-full">
                    Continue Shopping
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  <AnimatePresence>
                    {items.map((item, i) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, height: 0, x: 50 }}
                        animate={{ opacity: 1, height: "auto", x: 0 }}
                        exit={{ opacity: 0, height: 0, x: 50 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex gap-4"
                      >
                        <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md bg-secondary">
                          <Image src={item.image} alt={item.title} fill className="object-cover" />
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex justify-between">
                            <div>
                              <h4 className="text-sm font-bold text-foreground line-clamp-1">{item.title}</h4>
                              <p className="text-xs text-muted mt-1">
                                {item.variant.color} {item.variant.size ? `| ${item.variant.size}` : ''}
                              </p>
                            </div>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="text-muted hover:text-destructive shrink-0 ml-2"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center rounded-md border border-muted">
                              <button
                                onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                className="px-2 py-1 text-muted hover:text-foreground"
                              >
                                -
                              </button>
                              <span className="px-2 text-sm font-medium">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="px-2 py-1 text-muted hover:text-foreground"
                              >
                                +
                              </button>
                            </div>
                            <span className="font-bold text-foreground">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-muted p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-bold text-foreground">₹{subtotal.toFixed(2)}</span>
                </div>
                <p className="mb-6 text-xs text-muted">Shipping and taxes calculated at checkout.</p>
                <Link href="/checkout" onClick={() => setIsCartOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Proceed to Checkout
                  </Button>
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
