"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import type { Product } from "@/lib/types"
import { ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"

export default function ProductDetail({ params }: { params: { sku: string } }) {
  const { sku } = params
  const { toast } = useToast()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/products/${sku}`)
        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err?.error || `Failed to load product (${res.status})`)
        }
        const data = await res.json()
        setProduct(data)
      } catch (error: any) {
        toast({ title: "Load failed", description: String(error?.message || error), variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [sku, toast])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <Link href="/products" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition mb-6">
            <ArrowLeft className="w-5 h-5" />
            Products
          </Link>
          <h1 className="text-3xl font-bold">Product Details</h1>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : product ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="bg-muted h-64 flex items-center justify-center">
                <img src={product.images?.[0] || "/placeholder.svg"} alt={product.name} className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="lg:col-span-2 bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>
                  <h2 className="text-2xl font-bold">{product.name}</h2>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Price</p>
                  <p className="text-3xl font-bold text-accent">₹{product.price}</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-6">{product.description}</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Category</p>
                  <p className="text-lg font-semibold">{product.category}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Brand</p>
                  <p className="text-lg font-semibold">{product.brand}</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-lg p-6">
            <p className="text-muted-foreground">Product not found.</p>
          </div>
        )}
      </main>
      <Toaster />
    </div>
  )
}