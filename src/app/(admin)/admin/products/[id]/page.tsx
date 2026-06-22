import { ProductForm } from "@/components/admin/product-form"
import { Suspense } from "react"

export default function EditProductPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted">Loading...</div>}>
      <ProductForm />
    </Suspense>
  )
}
