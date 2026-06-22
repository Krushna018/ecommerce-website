import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        serif: ["var(--font-playfair)", "serif"],
      },
      colors: {
        background: "#F8F9FA",
        secondary: "#FFFFFF",
        foreground: "#0F172A",
        muted: "#64748B",
        accent: "#4F46E5", // Elegant Indigo
        accentHover: "#4338CA",
        destructive: "#EF4444",
        success: "#10B981",
        card: "#FFFFFF",
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(15, 23, 42, 0.05)",
        cardHover: "0 10px 40px -5px rgba(15, 23, 42, 0.1)",
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.05)",
      },
      keyframes: {
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        aurora: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        }
      },
      animation: {
        shimmer: "shimmer 1.5s infinite linear",
        aurora: "aurora 15s ease infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
