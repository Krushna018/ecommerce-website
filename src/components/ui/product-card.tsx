"use client";

import { useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "./button"
import { cn } from "@/lib/utils"
import { useCart } from "@/components/storefront/cart-context"
import Link from "next/link"

interface ProductCardProps {
  product: {
    id: string;
    title: string;
    price: number;
    salePrice?: number;
    image: string;
    secondaryImage?: string;
    badge?: string;
  }
}

export function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const { addItem } = useCart()

  return (
    <motion.div 
      className="group relative flex flex-col gap-4 h-full p-3 -m-3 rounded-xl transition-all duration-300 hover:bg-white hover:shadow-cardHover"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6 }}
    >
      {/* Full Card Link overlay */}
      <Link href={`/products/${product.id}`} className="absolute inset-0 z-10" aria-label={`View ${product.title}`} />

      {/* Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-secondary shadow-sm group-hover:shadow-md transition-shadow duration-300 pointer-events-none">
        {product.badge && (
          <div className="absolute left-2 top-2 z-20 rounded bg-accent px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
            {product.badge}
          </div>
        )}
        
        <Image
          src={product.image}
          alt={product.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className={cn(
            "object-cover transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]",
            isHovered ? "scale-105" : "scale-100"
          )}
        />

        {product.secondaryImage && (
          <Image
            src={product.secondaryImage}
            alt={`${product.title} alternate view`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className={cn(
              "object-cover transition-opacity duration-500 absolute inset-0 z-10",
              isHovered ? "opacity-100" : "opacity-0"
            )}
          />
        )}

        {/* Quick Add Button overlay - Positioned at the bottom of the image */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-4 left-4 right-4 z-30 pointer-events-auto"
            >
              <Button 
                variant="outline" 
                className="w-full glass text-foreground hover:bg-white/90 border-white/40 shadow-lg"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  addItem({
                    id: `${product.id}-default`,
                    productId: product.id,
                    title: product.title,
                    price: product.salePrice || product.price,
                    image: product.image,
                    quantity: 1,
                    variant: { color: "Default", size: "Default" }
                  })
                }}
              >
                Quick Add
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-1 mt-auto pointer-events-none relative z-20">
        <h3 className="heading-product text-foreground">{product.title}</h3>
        <div className="flex items-center gap-2">
          {product.salePrice ? (
             <>
               <span className="text-body text-destructive font-medium">₹{product.salePrice.toFixed(2)}</span>
               <span className="text-body text-muted line-through">₹{product.price.toFixed(2)}</span>
             </>
          ) : (
            <span className="text-body text-foreground font-medium">₹{product.price.toFixed(2)}</span>
          )}
        </div>
      </div>
    </motion.div>
  )
}
