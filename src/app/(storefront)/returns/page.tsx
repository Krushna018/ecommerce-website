"use client";

import { motion } from "framer-motion";
import { RotateCcw, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const steps = [
  { step: "01", title: "Initiate Return", desc: "Go to Account > Orders and click 'Request Return' on the item you want to return." },
  { step: "02", title: "Pack Your Item", desc: "Place the item in its original packaging with all tags attached. Include the return slip." },
  { step: "03", title: "Ship It Back", desc: "Use the prepaid return label sent to your email. Drop off at any partner courier location." },
  { step: "04", title: "Get Refunded", desc: "Once we inspect and approve the return, your refund is processed within 5–7 business days." },
];

const eligible = [
  "Unworn and unwashed items",
  "Items with original tags attached",
  "Items in original packaging",
  "Items returned within 30 days of delivery",
  "Defective or damaged items (report within 48 hours)",
];

const notEligible = [
  "Intimate apparel and swimwear",
  "Personalized or custom-made items",
  "Items marked as 'Final Sale'",
  "Items without original tags or packaging",
  "Items showing signs of wear, washing, or alteration",
  "Gift cards",
];

export default function ReturnsPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-foreground py-20 md:py-28">
        <div className="max-w-[1440px] mx-auto px-6 md:px-16 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <RotateCcw className="w-10 h-10 text-accent mx-auto mb-4" />
            <h1 className="heading-section text-white mb-4">Returns Policy</h1>
            <p className="text-white/60 text-lg max-w-lg mx-auto">
              Not completely satisfied? No worries. We offer hassle-free returns within 30 days of delivery.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="max-w-[900px] mx-auto px-6 md:px-16 py-20">
        {/* How It Works */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-16">
          <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
            <span className="h-8 w-1 bg-accent rounded-full" />
            How Returns Work
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative bg-secondary/30 border border-muted rounded-xl p-6"
              >
                <span className="text-4xl font-bold text-accent/20 absolute top-4 right-4">{s.step}</span>
                <h3 className="font-bold mb-2 mt-2">{s.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Eligible / Not Eligible */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
              <span className="h-8 w-1 bg-green-500 rounded-full" />
              Eligible for Return
            </h2>
            <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/30 rounded-xl p-6">
              <ul className="flex flex-col gap-3">
                {eligible.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
              <span className="h-8 w-1 bg-red-500 rounded-full" />
              Not Eligible
            </h2>
            <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/30 rounded-xl p-6">
              <ul className="flex flex-col gap-3">
                {notEligible.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm">
                    <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>

        {/* Refund Info */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-16">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-3">
            <span className="h-8 w-1 bg-accent rounded-full" />
            Refund Information
          </h2>
          <div className="bg-secondary/30 border border-muted rounded-xl p-6 text-sm text-muted leading-relaxed flex flex-col gap-3">
            <p>Refunds are issued to the <strong className="text-foreground">original payment method</strong> used at checkout.</p>
            <p>• <strong className="text-foreground">Credit/Debit Card:</strong> 5–7 business days after return approval</p>
            <p>• <strong className="text-foreground">UPI/Net Banking:</strong> 3–5 business days after return approval</p>
            <p>• <strong className="text-foreground">Cash on Delivery:</strong> Refund via bank transfer within 7–10 business days (bank details required)</p>
            <p>Shipping charges are non-refundable unless the return is due to a defect or error on our part.</p>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center bg-accent/5 border border-accent/20 rounded-xl p-8">
          <p className="text-lg font-bold mb-2">Need Help with a Return?</p>
          <p className="text-sm text-muted mb-6">Our support team is here to make the process as smooth as possible.</p>
          <Link href="/contact">
            <Button variant="primary" className="gap-2">Contact Support <ArrowRight className="w-4 h-4" /></Button>
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
