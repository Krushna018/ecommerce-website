"use client";

import { motion } from "framer-motion";
import { Heart, Leaf, Gem, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.15, ease: "easeOut" },
  }),
};

const stats = [
  { value: "50K+", label: "Happy Customers" },
  { value: "200+", label: "Premium Products" },
  { value: "15+", label: "Countries Served" },
  { value: "98%", label: "Satisfaction Rate" },
];

const values = [
  {
    icon: <Gem className="w-6 h-6" />,
    title: "Uncompromising Quality",
    description: "Every product is meticulously crafted from the finest materials sourced from trusted artisans around the world.",
  },
  {
    icon: <Leaf className="w-6 h-6" />,
    title: "Sustainable Practices",
    description: "From organic fabrics to eco-friendly packaging, sustainability isn't a trend for us — it's our foundation.",
  },
  {
    icon: <Heart className="w-6 h-6" />,
    title: "Designed with Love",
    description: "Our in-house design team obsesses over every stitch, seam, and silhouette to ensure timeless elegance.",
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: "Community First",
    description: "We believe in fair wages, ethical sourcing, and empowering the communities behind our products.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[70vh] min-h-[500px] overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent z-10" />
          <img
            src="https://bieckdblwxpkpfjicylm.supabase.co/storage/v1/object/public/brand-assets/about-hero-1782017220384.png"
            alt="Our Atelier"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-20 h-full flex items-center max-w-[1440px] mx-auto px-6 md:px-16">
          <motion.div
            initial="hidden"
            animate="visible"
            className="max-w-xl"
          >
            <motion.span
              custom={0}
              variants={fadeUp}
              className="text-accent font-bold tracking-widest uppercase text-sm mb-4 block"
            >
              Our Story
            </motion.span>
            <motion.h1
              custom={1}
              variants={fadeUp}
              className="heading-hero text-white leading-tight mb-6"
            >
              Crafting Tomorrow's Classics
            </motion.h1>
            <motion.p
              custom={2}
              variants={fadeUp}
              className="text-lg text-white/80 leading-relaxed"
            >
              Founded in 2026, STORE. was born from a simple belief — that everyday essentials
              should be extraordinary. We blend modern design with artisanal craftsmanship to
              create products that stand the test of time.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-foreground">
        <div className="max-w-[1440px] mx-auto px-6 md:px-16 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="text-3xl md:text-4xl font-bold text-accent mb-2">{stat.value}</p>
                <p className="text-white/70 text-sm tracking-wide">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section — Image Left, Text Right */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-16 py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="https://bieckdblwxpkpfjicylm.supabase.co/storage/v1/object/public/brand-assets/about-craftsmanship-1782017221435.png"
                alt="Our Craftsmanship"
                className="w-full h-[500px] object-cover"
              />
            </div>
            {/* Floating accent box */}
            <div className="absolute -bottom-6 -right-6 bg-accent text-white p-6 rounded-xl shadow-lg hidden md:block">
              <p className="text-3xl font-bold">100%</p>
              <p className="text-sm mt-1">Ethically Sourced</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="flex flex-col gap-6"
          >
            <span className="text-accent font-bold tracking-widest uppercase text-xs">Our Mission</span>
            <h2 className="heading-section">Redefining Modern Commerce</h2>
            <p className="text-muted text-lg leading-relaxed">
              We set out to challenge the fast-fashion industry by proving that premium quality
              and accessible pricing can coexist. Every piece in our collection undergoes a
              rigorous 12-step quality check before it reaches your doorstep.
            </p>
            <p className="text-muted text-lg leading-relaxed">
              Our team of 30+ designers, artisans, and engineers work tirelessly to push the
              boundaries of what everyday fashion can be — combining cutting-edge materials
              with timeless silhouettes.
            </p>
            <Link href="/products" className="w-fit">
              <Button variant="primary" className="mt-4 gap-2">
                Explore Our Collection <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Values Grid */}
      <section className="bg-secondary/30 py-24">
        <div className="max-w-[1440px] mx-auto px-6 md:px-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-accent font-bold tracking-widest uppercase text-xs mb-3 block">What We Stand For</span>
            <h2 className="heading-section">Our Core Values</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((val, i) => (
              <motion.div
                key={val.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-background p-8 rounded-2xl border border-muted shadow-sm hover:shadow-cardHover transition-shadow group"
              >
                <div className="h-14 w-14 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-6 group-hover:bg-accent group-hover:text-white transition-colors">
                  {val.icon}
                </div>
                <h3 className="font-bold text-lg mb-3">{val.title}</h3>
                <p className="text-muted text-sm leading-relaxed">{val.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Sustainability Section — Text Left, Image Right */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-16 py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="flex flex-col gap-6 order-2 md:order-1"
          >
            <span className="text-accent font-bold tracking-widest uppercase text-xs">Sustainability</span>
            <h2 className="heading-section">Fashion That Cares</h2>
            <p className="text-muted text-lg leading-relaxed">
              We're committed to reducing our environmental footprint at every step. From using
              100% organic cotton and recycled materials to carbon-neutral shipping, every
              decision we make is guided by our responsibility to the planet.
            </p>
            <div className="flex flex-col gap-4 mt-4">
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <span className="text-sm">100% recyclable packaging materials</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <span className="text-sm">Carbon-neutral delivery on all orders</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <span className="text-sm">Fair Trade certified manufacturing partners</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <span className="text-sm">Water-saving production techniques</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative order-1 md:order-2"
          >
            <div className="rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="https://bieckdblwxpkpfjicylm.supabase.co/storage/v1/object/public/brand-assets/about-sustainability-1782017221791.png"
                alt="Sustainable Fashion"
                className="w-full h-[500px] object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-6 md:mx-16 mb-24">
        <div className="relative overflow-hidden rounded-2xl p-12 md:p-20 text-center bg-foreground">
          <div className="absolute inset-0 opacity-30 bg-[linear-gradient(135deg,#4F46E5,#10B981,#3B82F6,#8B5CF6)] bg-[length:400%_400%] animate-aurora" />
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="heading-section text-white mb-4">Join the STORE. Family</h2>
              <p className="text-white/80 text-lg max-w-lg mx-auto mb-10">
                Discover premium essentials that elevate your everyday life. Start your journey with us today.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/products">
                  <Button variant="primary" size="lg" className="bg-white text-foreground hover:bg-white/90 shadow-glass gap-2">
                    Shop Now <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="ghost" size="lg" className="text-white hover:bg-white/10">
                    Create Account
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
