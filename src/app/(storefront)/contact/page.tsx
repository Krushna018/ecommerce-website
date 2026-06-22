"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const contactInfo = [
  {
    icon: <Mail className="w-6 h-6" />,
    title: "Email Us",
    value: "support@store.com",
    desc: "We'll respond within 24 hours",
  },
  {
    icon: <Phone className="w-6 h-6" />,
    title: "Call Us",
    value: "+91 98765 43210",
    desc: "Mon–Sat, 9AM – 7PM IST",
  },
  {
    icon: <MapPin className="w-6 h-6" />,
    title: "Visit Us",
    value: "123 Fashion Street, Mumbai",
    desc: "Maharashtra, India 400001",
  },
  {
    icon: <Clock className="w-6 h-6" />,
    title: "Business Hours",
    value: "Mon – Sat: 9AM – 7PM",
    desc: "Sunday: Closed",
  },
];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate form submission
    setSubmitted(true);
  };

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-foreground py-20 md:py-28">
        <div className="max-w-[1440px] mx-auto px-6 md:px-16 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Mail className="w-10 h-10 text-accent mx-auto mb-4" />
            <h1 className="heading-section text-white mb-4">Contact Us</h1>
            <p className="text-white/60 text-lg max-w-lg mx-auto">
              Have a question, feedback, or just want to say hello? We'd love to hear from you.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 md:px-16 py-20">
        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {contactInfo.map((info, i) => (
            <motion.div
              key={info.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-secondary/30 border border-muted rounded-xl p-6 text-center hover:shadow-sm transition-shadow group"
            >
              <div className="h-14 w-14 rounded-full bg-accent/10 flex items-center justify-center text-accent mx-auto mb-4 group-hover:bg-accent group-hover:text-white transition-colors">
                {info.icon}
              </div>
              <h3 className="font-bold text-sm mb-1">{info.title}</h3>
              <p className="font-medium text-sm text-foreground">{info.value}</p>
              <p className="text-xs text-muted mt-1">{info.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Contact Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 gap-12"
        >
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-3">
              <span className="h-8 w-1 bg-accent rounded-full" />
              Send Us a Message
            </h2>
            <p className="text-muted text-sm leading-relaxed mb-8">
              Fill out the form and our team will get back to you within 24 hours. For urgent matters, please call us directly.
            </p>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/30 rounded-xl p-8 text-center"
              >
                <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h3 className="font-bold text-lg mb-2">Message Sent!</h3>
                <p className="text-sm text-muted">
                  Thank you for reaching out. We'll get back to you within 24 hours.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setFormData({ name: "", email: "", subject: "", message: "" }); }}
                  className="text-accent text-sm font-bold mt-4 hover:underline"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm text-muted mb-1.5">Your Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full p-3 bg-secondary/50 border border-muted rounded-lg focus:border-accent focus:outline-none text-sm"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-muted mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full p-3 bg-secondary/50 border border-muted rounded-lg focus:border-accent focus:outline-none text-sm"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-muted mb-1.5">Subject</label>
                  <select
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full p-3 bg-secondary/50 border border-muted rounded-lg focus:border-accent focus:outline-none text-sm"
                  >
                    <option value="">Select a subject...</option>
                    <option value="order">Order Inquiry</option>
                    <option value="return">Return / Exchange</option>
                    <option value="product">Product Question</option>
                    <option value="feedback">Feedback</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-muted mb-1.5">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full p-3 bg-secondary/50 border border-muted rounded-lg focus:border-accent focus:outline-none text-sm resize-none"
                    placeholder="Tell us how we can help..."
                  />
                </div>
                <Button type="submit" variant="primary" size="lg" className="w-full gap-2">
                  <Send className="w-4 h-4" /> Send Message
                </Button>
              </form>
            )}
          </div>

          {/* Map / Info Side */}
          <div className="flex flex-col gap-6">
            <div className="bg-secondary/30 border border-muted rounded-xl overflow-hidden h-[300px] flex items-center justify-center">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d241317.11609823277!2d72.74109995709657!3d19.08219783958164!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c6306644edc1%3A0x5da4ed8f8d648c69!2sMumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1625632459875!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="rounded-xl"
              />
            </div>
            <div className="bg-accent/5 border border-accent/20 rounded-xl p-6">
              <h3 className="font-bold mb-3">Quick Support</h3>
              <p className="text-sm text-muted leading-relaxed mb-4">
                For faster assistance, try these resources first:
              </p>
              <ul className="flex flex-col gap-2 text-sm">
                <li><a href="/faq" className="text-accent hover:underline">→ Check our FAQ</a></li>
                <li><a href="/shipping" className="text-accent hover:underline">→ Shipping information</a></li>
                <li><a href="/returns" className="text-accent hover:underline">→ Returns & exchanges</a></li>
              </ul>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
