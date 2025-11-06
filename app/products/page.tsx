"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import type { Product } from "@/lib/types"
import { Search, ArrowLeft, Plus } from "lucide-react"
import { Toaster } from "@/components/ui/toaster"
import { useToast } from "@/hooks/use-toast"

export default function ProductCatalog() {
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [editingSku, setEditingSku] = useState<string | null>(null)
  const [form, setForm] = useState({
    sku: "",
    name: "",
    description: "",
    category: "",
    brand: "",
    price: "",
    image: "",
  })
  const { toast } = useToast()

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await fetch(`/api/products`)
        const data = await res.json()
        setProducts(data)
        setFilteredProducts(data)
      } catch (error) {
        console.error("Failed to load products:", error)
        toast({
          title: "Load failed",
          description: "Could not fetch products from server.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [toast])

  useEffect(() => {
    const filterProducts = async () => {
      const params = new URLSearchParams()
      if (searchQuery) params.set("query", searchQuery)
      if (selectedCategory) params.set("category", selectedCategory)
      if (maxPrice) params.set("maxPrice", maxPrice)
      try {
        const res = await fetch(`/api/products?${params.toString()}`)
        const results = await res.json()
        setFilteredProducts(results)
      } catch (error) {
        console.error("Failed to filter products:", error)
        toast({
          title: "Filter failed",
          description: "Could not query products.",
          variant: "destructive",
        })
      }
    }

    filterProducts()
  }, [searchQuery, selectedCategory, maxPrice, toast])

  const categories = Array.from(new Set(products.map((p) => p.category)))

  const openCreate = () => {
    setForm({ sku: "", name: "", description: "", category: "", brand: "", price: "", image: "" })
    setCreating(true)
  }

  const openEdit = (p: Product) => {
    setForm({
      sku: p.sku,
      name: p.name,
      description: p.description,
      category: p.category,
      brand: p.brand,
      price: String(p.price),
      image: p.images?.[0] || "",
    })
    setEditingSku(p.sku)
  }

  const closeModals = () => {
    setCreating(false)
    setEditingSku(null)
  }

  const refreshList = async () => {
    try {
      const res = await fetch(`/api/products`)
      const data = await res.json()
      setProducts(data)
      setFilteredProducts(data)
    } catch (e) {
      // already handled by toasts in callers
    }
  }

  const submitCreate = async () => {
    try {
      if (!form.sku.trim() || !form.name.trim() || !form.category.trim() || !form.brand.trim()) {
        toast({ title: "Missing fields", description: "SKU, Name, Category, and Brand are required.", variant: "destructive" })
        return
      }
      const priceVal = Number.parseInt(form.price || "0", 10)
      if (Number.isNaN(priceVal) || priceVal < 0) {
        toast({ title: "Invalid price", description: "Price must be a non-negative integer.", variant: "destructive" })
        return
      }
      const payload = {
        sku: form.sku.trim(),
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        brand: form.brand.trim(),
        price: priceVal,
        attributes: {},
        images: form.image ? [form.image] : [],
      }
      const res = await fetch(`/api/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error || `Create failed (${res.status})`)
      }
      await refreshList()
      closeModals()
      toast({ title: "Product created", description: `${payload.name} (${payload.sku})` })
    } catch (error: any) {
      toast({ title: "Create failed", description: String(error?.message || error), variant: "destructive" })
    }
  }

  const submitEdit = async () => {
    if (!editingSku) return
    try {
      if (!form.name.trim() || !form.category.trim() || !form.brand.trim()) {
        toast({ title: "Missing fields", description: "Name, Category, and Brand are required.", variant: "destructive" })
        return
      }
      const priceVal = Number.parseInt(form.price || "0", 10)
      if (Number.isNaN(priceVal) || priceVal < 0) {
        toast({ title: "Invalid price", description: "Price must be a non-negative integer.", variant: "destructive" })
        return
      }
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        brand: form.brand.trim(),
        price: priceVal,
        images: form.image ? [form.image] : [],
      }
      const res = await fetch(`/api/products/${editingSku}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error || `Update failed (${res.status})`)
      }
      await refreshList()
      closeModals()
      toast({ title: "Product updated", description: `${payload.name || editingSku}` })
    } catch (error: any) {
      toast({ title: "Update failed", description: String(error?.message || error), variant: "destructive" })
    }
  }

  const submitDelete = async () => {
    if (!editingSku) return
    try {
      const res = await fetch(`/api/products/${editingSku}`, { method: "DELETE" })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error || `Delete failed (${res.status})`)
      }
      await refreshList()
      closeModals()
      toast({ title: "Product deleted", description: `${editingSku}` })
    } catch (error: any) {
      toast({ title: "Delete failed", description: String(error?.message || error), variant: "destructive" })
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition">
              <ArrowLeft className="w-5 h-5" />
              Dashboard
            </Link>
          </div>
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">Product Catalog</h1>
            <button onClick={openCreate} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition">
              <Plus className="w-5 h-5" />
              Add Product
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Filters */}
        <div className="bg-card border border-border rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Filters</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Product name or SKU..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Max Price (₹)</label>
              <input
                type="number"
                placeholder="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-4 py-2 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-12">Loading products...</div>
        ) : (
          <>
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{filteredProducts.length}</span> products
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <div
                  key={product.sku}
                  className="bg-card border border-border rounded-lg overflow-hidden hover:border-primary/50 transition"
                >
                  <div className="bg-muted h-40 flex items-center justify-center text-muted-foreground">
                    <img
                      src={product.images[0] || "/placeholder.svg"}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">{product.sku}</p>
                    <h3 className="text-lg font-semibold mb-1">{product.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{product.description}</p>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-bold text-accent">₹{product.price}</span>
                      <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded">
                        {product.category}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(product)} className="flex-1 bg-primary text-primary-foreground py-2 rounded-lg hover:opacity-90 transition text-sm font-medium">
                        Edit
                      </button>
                      <Link href={`/products/${product.sku}`} className="flex-1 bg-secondary text-secondary-foreground py-2 rounded-lg hover:opacity-90 transition text-sm font-medium text-center inline-flex items-center justify-center">
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
      {/* Create Modal */}
      {creating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card border border-border rounded-lg w-full max-w-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Add Product</h2>
            <div className="grid gap-3">
              <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="SKU" className="px-3 py-2 bg-input border border-border rounded" />
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className="px-3 py-2 bg-input border border-border rounded" />
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="px-3 py-2 bg-input border border-border rounded" />
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Category" className="px-3 py-2 bg-input border border-border rounded" />
              <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Brand" className="px-3 py-2 bg-input border border-border rounded" />
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Price (₹)" className="px-3 py-2 bg-input border border-border rounded" />
              <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="Image URL" className="px-3 py-2 bg-input border border-border rounded" />
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={submitCreate} className="flex-1 bg-primary text-primary-foreground py-2 rounded">Create</button>
              <button onClick={closeModals} className="flex-1 bg-secondary text-secondary-foreground py-2 rounded">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingSku && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card border border-border rounded-lg w-full max-w-lg p-6">
            <h2 className="text-xl font-semibold mb-2">Edit Product</h2>
            <p className="text-xs text-muted-foreground mb-4">SKU: {form.sku}</p>
            <div className="grid gap-3">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className="px-3 py-2 bg-input border border-border rounded" />
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="px-3 py-2 bg-input border border-border rounded" />
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Category" className="px-3 py-2 bg-input border border-border rounded" />
              <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Brand" className="px-3 py-2 bg-input border border-border rounded" />
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Price (₹)" className="px-3 py-2 bg-input border border-border rounded" />
              <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="Image URL" className="px-3 py-2 bg-input border border-border rounded" />
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={submitEdit} className="flex-1 bg-primary text-primary-foreground py-2 rounded">Save</button>
              <button onClick={submitDelete} className="flex-1 bg-destructive text-destructive-foreground py-2 rounded">Delete</button>
              <button onClick={closeModals} className="flex-1 bg-secondary text-secondary-foreground py-2 rounded">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <Toaster />
    </div>
  )
}
