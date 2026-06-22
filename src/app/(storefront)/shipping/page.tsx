"use client";

import { motion } from "framer-motion";
import { Truck, Clock, Globe, Package, MapPin, AlertCircle } from "lucide-react";

const shippingMethods = [
  {
    icon: <Package className="w-6 h-6" />,
    title: "Standard Shipping",
    time: "5–7 Business Days",
    price: "Free on orders over ₹2,000",
    details: "₹99 for orders under ₹2,000",
  },
  {
    icon: <Truck className="w-6 h-6" />,
    title: "Express Shipping",
    time: "2–3 Business Days",
    price: "₹249",
    details: "Available for all orders",
  },
  {
    icon: <Globe className="w-6 h-6" />,
    title: "International Shipping",
    time: "10–15 Business Days",
    price: "Starting at ₹999",
    details: "Customs duties may apply",
  },
];

export default function ShippingPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-foreground py-20 md:py-28">
        <div className="max-w-[1440px] mx-auto px-6 md:px-16 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Truck className="w-10 h-10 text-accent mx-auto mb-4" />
            <h1 className="heading-section text-white mb-4">Shipping Policy</h1>
            <p className="text-white/60 text-lg max-w-lg mx-auto">
              We want your order to reach you as quickly and safely as possible. Here's everything you need to know about our shipping process.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="max-w-[900px] mx-auto px-6 md:px-16 py-20">
        {/* Shipping Methods */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
            <span className="h-8 w-1 bg-accent rounded-full" />
            Shipping Methods
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {shippingMethods.map((method, i) => (
              <motion.div
                key={method.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-secondary/30 border border-muted rounded-xl p-6 text-center hover:shadow-sm transition-shadow"
              >
                <div className="h-14 w-14 rounded-full bg-accent/10 flex items-center justify-center text-accent mx-auto mb-4">
                  {method.icon}
                </div>
                <h3 className="font-bold mb-2">{method.title}</h3>
                <div className="flex items-center justify-center gap-2 text-sm text-muted mb-2">
                  <Clock className="w-3 h-3" /> {method.time}
                </div>
                <p className="text-accent font-bold text-sm">{method.price}</p>
                <p className="text-xs text-muted mt-1">{method.details}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Policy Details */}
        <div className="flex flex-col gap-12">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-3">
              <span className="h-8 w-1 bg-accent rounded-full" />
              Order Processing
            </h2>
            <div className="bg-secondary/30 border border-muted rounded-xl p-6 text-sm text-muted leading-relaxed flex flex-col gap-3">
              <p>All orders are processed within <strong className="text-foreground">1–2 business days</strong> (Monday – Saturday, excluding public holidays) after payment confirmation.</p>
              <p>You will receive an email confirmation with your order details immediately after placing your order, and a shipping confirmation with tracking information once your order has been dispatched.</p>
              <p>Orders placed after 3:00 PM IST will be processed the following business day.</p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-3">
              <span className="h-8 w-1 bg-accent rounded-full" />
              Delivery Areas
            </h2>
            <div className="bg-secondary/30 border border-muted rounded-xl p-6 text-sm text-muted leading-relaxed flex flex-col gap-3">
              <p>We deliver to all serviceable pin codes across India through our trusted logistics partners. For remote areas, delivery may take an additional 2–3 business days.</p>
              <p>International shipping is currently available to the United States, United Kingdom, Canada, Australia, UAE, Singapore, and select European countries.</p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-3">
              <span className="h-8 w-1 bg-accent rounded-full" />
              Important Notes
            </h2>
            <div className="bg-accent/5 border border-accent/20 rounded-xl p-6 text-sm leading-relaxed flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <p>Delivery timelines are estimates and may vary during peak seasons, sales events, or due to unforeseen circumstances.</p>
              </div>
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <p>For Cash on Delivery (COD) orders, please keep the exact amount ready at the time of delivery.</p>
              </div>
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <p>STORE. is not responsible for delays caused by incorrect or incomplete shipping addresses provided at checkout.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
