"use client";

import { useState, useEffect, useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/ui/product-card"
import { supabase } from "@/lib/supabase"
import Link from "next/link"
import { Truck, ShieldCheck, Clock, RefreshCcw, ArrowRight, Sparkles, Star } from "lucide-react"

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.15, ease: "easeOut" },
  }),
};

export default function HomePage() {
  const [newArrivals, setNewArrivals] = useState<any[]>([])
  const [trending, setTrending] = useState<any[]>([])
  
  const { scrollY } = useScroll()
  const y1 = useTransform(scrollY, [0, 1000], [0, 200])
  const opacity = useTransform(scrollY, [0, 500], [1, 0])
  const scale = useTransform(scrollY, [0, 500], [1, 1.1])

  useEffect(() => {
    async function fetchProducts() {
      const { data } = await supabase
        .from('products')
        .select(`
          id, title, slug, price, sale_price,
          product_images ( image_url, sort_order )
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(16)

      if (data) {
        const formatted = data.map((p, index) => {
          const images = p.product_images?.sort((a: any, b: any) => a.sort_order - b.sort_order) || [];
          return {
            id: p.slug,
            title: p.title,
            price: p.price,
            salePrice: p.sale_price,
            image: images.length > 0 ? images[0].image_url : 'https://placehold.co/600x600?text=No+Image',
            secondaryImage: images.length > 1 ? images[1].image_url : undefined,
            badge: index < 4 ? "NEW" : (index % 3 === 0 ? "HOT" : undefined),
          }
        })
        
        setNewArrivals(formatted.slice(0, 8))
        setTrending(formatted.slice(8, 16))
      }
    }
    fetchProducts()
  }, [])

  return (
    <div className="flex flex-col overflow-hidden">
      
      {/* ═══════════ HERO SECTION ═══════════ */}
      <section className="relative h-[95vh] min-h-[600px] w-full overflow-hidden">
        {/* Parallax Background */}
        <motion.div className="absolute inset-0 z-0" style={{ y: y1, scale }}>
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/70 z-10" />
          <img 
            src="https://bieckdblwxpkpfjicylm.supabase.co/storage/v1/object/public/brand-assets/home-hero-1782017719544.png"
            alt="Premium Fashion Showroom"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </motion.div>
        
        {/* Hero Content */}
        <div className="relative z-20 flex h-full max-w-[1440px] mx-auto items-end pb-20 px-6 md:px-16">
          <motion.div
            initial="hidden"
            animate="visible"
            className="max-w-2xl"
          >
            <motion.div custom={0} variants={fadeUp} className="flex items-center gap-2 mb-6">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-blue-400 font-bold tracking-[0.25em] uppercase text-xs">Summer Collection 2026</span>
            </motion.div>
            
            <motion.h1
              custom={1}
              variants={fadeUp}
              className="text-5xl md:text-7xl font-serif font-bold text-white leading-[1.1] mb-8"
            >
              Where Style Meets
              <span className="block text-blue-400">Substance.</span>
            </motion.h1>
            
            <motion.p 
              custom={2}
              variants={fadeUp}
              className="text-lg md:text-xl text-white/70 leading-relaxed mb-10 max-w-lg"
            >
              Premium essentials designed for modern living. Tailored for comfort, crafted for elegance, built to last.
            </motion.p>
            
            <motion.div custom={3} variants={fadeUp} className="flex items-center gap-4">
              <Link href="/products">
                <Button variant="primary" size="lg" className="bg-white text-foreground hover:bg-white/90 shadow-glass gap-2 px-8">
                  Shop Now <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/new-arrivals">
                <Button variant="ghost" size="lg" className="text-white hover:bg-white/10 border border-white/20">
                  New Arrivals
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          style={{ opacity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2"
        >
          <span className="text-white/40 text-xs tracking-widest uppercase">Scroll</span>
          <div className="w-[1px] h-8 bg-gradient-to-b from-white/40 to-transparent animate-pulse" />
        </motion.div>
      </section>

      {/* ═══════════ MARQUEE BANNER ═══════════ */}
      <section className="bg-foreground py-4 overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap gap-8">
          {[...Array(3)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-8 text-white/50 text-sm font-bold tracking-[0.3em] uppercase">
              <span>Free Shipping Over ₹2000</span>
              <Star className="w-3 h-3 text-accent" />
              <span>Premium Quality</span>
              <Star className="w-3 h-3 text-accent" />
              <span>Sustainable Fashion</span>
              <Star className="w-3 h-3 text-accent" />
              <span>30-Day Returns</span>
              <Star className="w-3 h-3 text-accent" />
              <span>Ethical Sourcing</span>
              <Star className="w-3 h-3 text-accent" />
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════ FEATURED CATEGORIES ═══════════ */}
      <section className="mx-auto w-full max-w-[1440px] px-6 md:px-16 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-accent font-bold tracking-[0.25em] uppercase text-xs mb-3 block">Curated For You</span>
          <h2 className="heading-section">Shop by Category</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-auto md:h-[550px]">
          {/* Women's — Large Left */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="md:col-span-7 relative"
          >
            <Link href="/products?category=womens-apparel" className="group relative block h-full min-h-[350px] overflow-hidden rounded-2xl">
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent group-hover:from-black/80 transition-colors z-10" />
              <img 
                src="https://bieckdblwxpkpfjicylm.supabase.co/storage/v1/object/public/brand-assets/home-cat-women-1782017720721.png" 
                alt="Women's Collection" 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute bottom-8 left-8 z-20">
                <span className="text-white/60 text-xs font-bold tracking-[0.2em] uppercase mb-2 block">Discover</span>
                <h3 className="text-white text-3xl md:text-4xl font-serif mb-4">Women's Collection</h3>
                <div className="flex items-center gap-2 text-white font-medium text-sm group-hover:text-accent transition-colors">
                  Shop Now <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          </motion.div>
          
          {/* Right Column */}
          <div className="md:col-span-5 flex flex-col gap-6 h-full">
            {/* Accessories */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex-1 relative min-h-[200px]"
            >
              <Link href="/products?category=accessories" className="group relative block h-full overflow-hidden rounded-2xl">
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent group-hover:from-black/80 transition-colors z-10" />
                <img 
                  src="https://bieckdblwxpkpfjicylm.supabase.co/storage/v1/object/public/brand-assets/home-cat-accessories-1782017721249.png" 
                  alt="Accessories" 
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute bottom-6 left-6 z-20">
                  <h3 className="text-white text-2xl font-serif mb-2">Accessories</h3>
                  <div className="flex items-center gap-2 text-white font-medium text-sm group-hover:text-accent transition-colors">
                    Shop Now <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
            
            {/* Men's */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex-1 relative min-h-[200px]"
            >
              <Link href="/products?category=mens-apparel" className="group relative block h-full overflow-hidden rounded-2xl">
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent group-hover:from-black/80 transition-colors z-10" />
                <img 
                  src="https://bieckdblwxpkpfjicylm.supabase.co/storage/v1/object/public/brand-assets/home-cat-men-1782017720964.png" 
                  alt="Men's Essentials" 
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute bottom-6 left-6 z-20">
                  <h3 className="text-white text-2xl font-serif mb-2">Men's Essentials</h3>
                  <div className="flex items-center gap-2 text-white font-medium text-sm group-hover:text-accent transition-colors">
                    Shop Now <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ NEW ARRIVALS ═══════════ */}
      <section className="bg-secondary/20 py-24">
        <div className="mx-auto w-full max-w-[1440px] px-6 md:px-16">
          <div className="mb-12 flex items-end justify-between">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-accent font-bold tracking-[0.25em] uppercase text-xs mb-3 block">Fresh Drops</span>
              <h2 className="heading-section">New Arrivals</h2>
            </motion.div>
            <Link href="/products">
              <Button variant="ghost" className="hidden md:flex gap-2 group">
                View All <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
          
          {newArrivals.length === 0 ? (
            <div className="flex justify-center py-10 text-muted">Loading products...</div>
          ) : (
            <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
              {newArrivals.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}

          <div className="flex justify-center mt-12 md:hidden">
            <Link href="/products">
              <Button variant="outline" className="gap-2">
                View All Products <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════ PROMOTIONAL BANNER ═══════════ */}
      <section className="mx-auto w-full max-w-[1440px] px-6 md:px-16 py-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl p-12 text-center shadow-2xl md:p-24 bg-foreground"
        >
           <div className="absolute inset-0 opacity-30 bg-[linear-gradient(135deg,#4F46E5,#10B981,#3B82F6,#8B5CF6)] bg-[length:400%_400%] animate-aurora" />
           <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]" />
           
           <div className="relative z-10">
             <motion.div
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
             >
               <span className="text-white/70 font-bold tracking-[0.3em] uppercase text-xs mb-6 block">Limited Time Offer</span>
               <h2 className="text-4xl md:text-5xl font-serif font-bold text-white mb-6">Mid-Season Sale</h2>
               <p className="text-white/80 mb-10 text-lg max-w-lg mx-auto">Up to 40% off selected luxury items. Upgrade your wardrobe today before it's gone.</p>
               <Link href="/products">
                 <Button variant="primary" size="lg" className="bg-white text-foreground hover:bg-white/90 shadow-glass gap-2 px-10">
                   Shop Sale <ArrowRight className="w-4 h-4" />
                 </Button>
               </Link>
             </motion.div>
           </div>
        </motion.div>
      </section>

      {/* ═══════════ TRENDING NOW ═══════════ */}
      {trending.length > 0 && (
        <section className="py-24 bg-secondary/10">
          <div className="mx-auto w-full max-w-[1440px] px-6 md:px-16">
            <div className="mb-12 flex items-end justify-between">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <span className="text-destructive font-bold tracking-[0.25em] uppercase text-xs mb-3 block">Most Loved</span>
                <h2 className="heading-section">Trending Now</h2>
              </motion.div>
            </div>
            
            <div className="relative -mx-6 md:mx-0">
              <div 
                className="flex gap-6 px-6 md:px-0 overflow-x-auto snap-x snap-mandatory pb-10"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {trending.map((product, i) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="min-w-[280px] w-[280px] md:min-w-[320px] md:w-[320px] snap-start shrink-0"
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ═══════════ TRUST FEATURES ═══════════ */}
      <section className="mx-auto w-full max-w-[1440px] px-6 md:px-16 py-24">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { icon: <Truck className="h-7 w-7" />, title: "Free Shipping", desc: "On all orders over ₹2000" },
            { icon: <RefreshCcw className="h-7 w-7" />, title: "Easy Returns", desc: "30-day return policy" },
            { icon: <ShieldCheck className="h-7 w-7" />, title: "Secure Checkout", desc: "100% protected payments" },
            { icon: <Clock className="h-7 w-7" />, title: "24/7 Support", desc: "Dedicated customer service" },
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center gap-4 p-6 rounded-2xl border border-transparent hover:border-muted hover:shadow-sm transition-all group"
            >
              <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center text-foreground group-hover:bg-accent group-hover:text-white transition-colors">
                {feature.icon}
              </div>
              <div>
                <h3 className="font-bold mb-1">{feature.title}</h3>
                <p className="text-sm text-muted">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
