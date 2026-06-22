"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqs = [
  {
    category: "Orders & Shipping",
    questions: [
      {
        q: "How long does shipping take?",
        a: "Standard shipping takes 5–7 business days within India. Express shipping is available for 2–3 business day delivery. International orders typically take 10–15 business days.",
      },
      {
        q: "How can I track my order?",
        a: "Once your order ships, you'll receive a tracking link via email. You can also check your order status anytime from your Account > Orders page.",
      },
      {
        q: "Do you ship internationally?",
        a: "Yes! We ship to over 15 countries worldwide. International shipping rates and delivery times vary by destination.",
      },
      {
        q: "Can I change or cancel my order?",
        a: "Orders can be modified or cancelled within 2 hours of placement. After that, the order enters processing and cannot be changed. Please contact us immediately if you need assistance.",
      },
    ],
  },
  {
    category: "Returns & Refunds",
    questions: [
      {
        q: "What is your return policy?",
        a: "We offer a 30-day return policy on all unworn, unwashed items with original tags attached. Items must be in their original packaging.",
      },
      {
        q: "How do I initiate a return?",
        a: "Go to your Account > Orders, find the order, and click 'Request Return'. You'll receive a prepaid return shipping label via email within 24 hours.",
      },
      {
        q: "When will I receive my refund?",
        a: "Refunds are processed within 5–7 business days after we receive and inspect the returned item. The refund will be credited to your original payment method.",
      },
      {
        q: "Can I exchange an item instead of returning it?",
        a: "Absolutely! During the return process, you can select 'Exchange' and choose a different size or color. Exchanges are processed with priority shipping at no extra cost.",
      },
    ],
  },
  {
    category: "Products & Sizing",
    questions: [
      {
        q: "How do I find my size?",
        a: "Each product page includes a detailed size guide with measurements in both inches and centimeters. We recommend measuring yourself and comparing to our charts for the best fit.",
      },
      {
        q: "Are your products true to size?",
        a: "Most of our products are true to size. However, some items may fit slightly differently. We include specific fit notes (e.g., 'runs small', 'relaxed fit') on each product page.",
      },
      {
        q: "What materials do you use?",
        a: "We use premium, ethically sourced materials including organic cotton, sustainably harvested linen, Italian leather, and recycled polyester. Material details are listed on every product page.",
      },
    ],
  },
  {
    category: "Payment & Security",
    questions: [
      {
        q: "What payment methods do you accept?",
        a: "We accept all major credit/debit cards, UPI, net banking, and Cash on Delivery (COD). All online payments are secured with 256-bit SSL encryption.",
      },
      {
        q: "Is my payment information secure?",
        a: "Yes, we use industry-standard encryption and never store your full card details on our servers. All transactions are processed through secure, PCI-compliant payment gateways.",
      },
      {
        q: "Do you offer EMI or installment options?",
        a: "Yes, EMI options are available on orders above ₹3,000 through select bank credit cards. You'll see available EMI plans at checkout.",
      },
    ],
  },
];

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-muted last:border-b-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-5 text-left group"
      >
        <span className="font-medium text-sm md:text-base pr-4 group-hover:text-accent transition-colors">
          {question}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-muted shrink-0 transition-transform duration-300 ${
            isOpen ? "rotate-180 text-accent" : ""
          }`}
        />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="text-muted text-sm leading-relaxed pb-5 pl-0 md:pl-4">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-foreground py-20 md:py-28">
        <div className="max-w-[1440px] mx-auto px-6 md:px-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <HelpCircle className="w-10 h-10 text-accent mx-auto mb-4" />
            <h1 className="heading-section text-white mb-4">
              Frequently Asked Questions
            </h1>
            <p className="text-white/60 text-lg max-w-lg mx-auto">
              Everything you need to know about shopping with STORE. Can't find
              what you're looking for? Contact our support team.
            </p>
          </motion.div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="max-w-[900px] mx-auto px-6 md:px-16 py-20">
        <div className="flex flex-col gap-16">
          {faqs.map((section, sIdx) => (
            <motion.div
              key={section.category}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: sIdx * 0.1 }}
            >
              <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
                <span className="h-8 w-1 bg-accent rounded-full" />
                {section.category}
              </h2>
              <div className="bg-secondary/30 rounded-xl border border-muted px-6">
                {section.questions.map((item) => (
                  <FAQItem
                    key={item.q}
                    question={item.q}
                    answer={item.a}
                  />
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
