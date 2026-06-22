import { ProductForm } from "@/components/admin/product-form"

export default function EditProductPage() {
  return (
    <ProductForm 
      initialData={{
        title: "Minimalist Linen Shirt",
        description: "A premium linen shirt perfect for everyday wear. Crafted with high-quality linen for ultimate breathability and comfort.",
        price: 85.00,
        sku: "SHRT-001",
        stock: 45,
        images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80"]
      }} 
    />
  )
}
