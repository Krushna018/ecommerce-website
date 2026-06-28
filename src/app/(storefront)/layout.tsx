import { Header } from "@/components/storefront/header"
import { Footer } from "@/components/storefront/footer"
import { AiChatbot } from "@/components/storefront/ai-chatbot"
import { CartProvider } from "@/components/storefront/cart-context"
import { CartDrawer } from "@/components/storefront/cart-drawer"

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 pt-[80px]">
          {children}
        </main>
        <Footer />
        <CartDrawer />
        <AiChatbot />
      </div>
    </CartProvider>
  )
}
