"use client";

import { useState, useEffect } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { ShoppingBag, Search, Menu, X, User, Heart } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCart } from "./cart-context"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

export function Header() {
  const router = useRouter()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false)
  
  const { itemCount, setIsCartOpen } = useCart()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([])
      return
    }

    const timer = setTimeout(async () => {
      setIsFetchingSuggestions(true)
      const { data } = await supabase
        .from('products')
        .select(`
          id, title, slug, price, sale_price,
          product_images(image_url, sort_order)
        `)
        .eq('status', 'active')
        .ilike('title', `%${searchQuery.trim()}%`)
        .limit(5)
      
      if (data) {
        setSuggestions(data.map(p => {
          const images = p.product_images?.sort((a: any, b: any) => a.sort_order - b.sort_order) || []
          return {
            id: p.slug,
            title: p.title,
            price: p.sale_price || p.price,
            image: images.length > 0 ? images[0].image_url : null
          }
        }))
      }
      setIsFetchingSuggestions(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  return (
    <>
      <header
        className={cn(
          "fixed top-0 z-40 w-full transition-all duration-300",
          isScrolled 
            ? "h-[60px] bg-background/80 backdrop-blur-md border-b border-black/5" 
            : "h-[80px] bg-transparent border-transparent"
        )}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-6 md:px-16">
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="h-6 w-6 text-foreground" />
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative flex items-center justify-center w-10 h-10 overflow-hidden rounded-md border border-muted bg-white shrink-0">
              <img src="/logo.png" alt="STORE." className="w-full h-full object-cover" />
            </div>
            <span className="font-serif text-2xl font-bold tracking-tight text-foreground">
              STORE<span className="text-accent">.</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-8 md:flex">
            {["New Arrivals", "Best Sellers", "Categories", "About"].map((item) => (
              <Link 
                key={item} 
                href={`/${item.toLowerCase().replace(" ", "-")}`}
                className="text-sm font-medium text-foreground transition-colors hover:text-accent"
              >
                {item}
              </Link>
            ))}
          </nav>

          {/* Icons */}
          <div className="flex items-center gap-4">
            <div className="relative flex items-center">
              <AnimatePresence>
                {isSearchOpen && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 300, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    className="overflow-visible mr-2 relative"
                  >
                    <form onSubmit={(e) => {
                      e.preventDefault()
                      if (searchQuery.trim()) {
                        router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`)
                        setIsSearchOpen(false)
                        setSearchQuery("")
                      }
                    }}>
                      <input 
                        type="text"
                        placeholder="Search products..."
                        className="w-full bg-transparent border-b border-foreground/30 px-2 py-1 text-sm outline-none focus:border-foreground transition-colors"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                        onBlur={() => {
                          if (!searchQuery) setIsSearchOpen(false)
                        }}
                      />
                    </form>

                    {/* Auto-Suggest Dropdown */}
                    <AnimatePresence>
                      {searchQuery.trim() && (suggestions.length > 0 || isFetchingSuggestions) && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute top-full left-0 mt-3 w-full bg-background border border-muted rounded-md shadow-lg overflow-hidden z-50"
                        >
                          {isFetchingSuggestions ? (
                            <div className="p-4 text-sm text-muted text-center">Searching...</div>
                          ) : (
                            <ul className="flex flex-col">
                              {suggestions.map(s => (
                                <li key={s.id}>
                                  <button 
                                    className="flex items-center gap-3 w-full p-3 hover:bg-secondary transition-colors text-left"
                                    onMouseDown={(e) => {
                                      e.preventDefault()
                                      router.push(`/products/${s.id}`)
                                      setIsSearchOpen(false)
                                      setSearchQuery("")
                                    }}
                                  >
                                    <div className="h-10 w-10 shrink-0 rounded bg-secondary overflow-hidden relative">
                                      {s.image && <img src={s.image} alt={s.title} className="w-full h-full object-cover" />}
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="text-sm font-medium text-foreground line-clamp-1">{s.title}</span>
                                      <span className="text-xs text-muted">₹{s.price.toFixed(2)}</span>
                                    </div>
                                  </button>
                                </li>
                              ))}
                              <li className="border-t border-muted">
                                <button
                                  className="w-full p-3 text-sm text-accent hover:bg-secondary transition-colors font-medium text-center"
                                  onMouseDown={(e) => {
                                    e.preventDefault()
                                    router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`)
                                    setIsSearchOpen(false)
                                    setSearchQuery("")
                                  }}
                                >
                                  View all results
                                </button>
                              </li>
                            </ul>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
              <button 
                className="text-foreground hover:text-accent transition-colors"
                onClick={() => {
                  if (isSearchOpen && searchQuery.trim()) {
                    router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`)
                    setIsSearchOpen(false)
                    setSearchQuery("")
                  } else {
                    setIsSearchOpen(!isSearchOpen)
                  }
                }}
              >
                <Search className="h-5 w-5" />
              </button>
            </div>
            <Link href="/login" className="text-foreground transition-colors hover:text-accent">
              <User className="h-5 w-5" />
            </Link>
            <Link href="/wishlist" className="text-foreground transition-colors hover:text-accent">
              <Heart className="h-5 w-5" />
            </Link>
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative text-foreground hover:text-accent transition-colors"
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background"
          >
            <div className="flex h-[80px] items-center justify-between px-6 border-b border-black/5">
              <Link href="/" className="flex items-center gap-3 group" onClick={() => setIsMobileMenuOpen(false)}>
                <div className="relative flex items-center justify-center w-10 h-10 overflow-hidden rounded-md border border-muted bg-white shrink-0">
                  <img src="/logo.png" alt="STORE." className="w-full h-full object-cover" />
                </div>
                <span className="font-serif text-2xl font-bold tracking-tight text-foreground">
                  STORE<span className="text-accent">.</span>
                </span>
              </Link>
              <button onClick={() => setIsMobileMenuOpen(false)}>
                <X className="h-6 w-6 text-foreground" />
              </button>
            </div>
            <nav className="flex flex-col gap-6 p-6">
              {["New Arrivals", "Best Sellers", "Categories", "About", "Account"].map((item, i) => (
                <motion.div
                  key={item}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link 
                    href={`/${item.toLowerCase().replace(" ", "-")}`}
                    className="text-2xl font-serif text-foreground"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item}
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
