"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import type { Product, Inventory } from "@/lib/types"
import { dataStore } from "@/lib/data-store"
import { ArrowLeft, Star, TrendingUp, Lightbulb, AlertCircle } from "lucide-react"

interface RecommendationWithScore {
  product: Product
  weight: number
  reason: string
  confidence: number
}

export default function Recommendations() {
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<string>("")
  const [recommendations, setRecommendations] = useState<RecommendationWithScore[]>([])
  const [insights, setInsights] = useState<string>("")
  const [inventoryStatus, setInventoryStatus] = useState<Map<string, Inventory>>(new Map())

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await fetch("/api/products")
        const data: Product[] = await res.json()
        setProducts(data)
        if (data.length > 0) {
          setSelectedProduct(data[0].sku)
        }

        // Load inventory data
        const invMap = new Map<string, Inventory>()
        data.forEach((p) => {
          const inv = dataStore.getInventory(p.sku, "WH1")
          if (inv) {
            invMap.set(p.sku, inv)
          }
        })
        setInventoryStatus(invMap)
      } catch (error) {
        console.error("Failed to load products:", error)
      }
    }

    loadProducts()
  }, [])

  useEffect(() => {
    if (!selectedProduct) return

    const selectedProd = products.find((p) => p.sku === selectedProduct)
    if (!selectedProd) return

    const recs: RecommendationWithScore[] = []

    // Strategy 1: Co-purchase recommendations from graph edges
    const edges = dataStore.getRecommendations(selectedProduct)
    edges.forEach((edge) => {
      const relatedSku = edge.sku_a === selectedProduct ? edge.sku_b : edge.sku_a
      const product = dataStore.getProduct(relatedSku)
      if (product) {
        recs.push({
          product,
          weight: edge.weight,
          reason: "Often purchased together",
          confidence: Math.min(edge.weight * 100, 95),
        })
      }
    })

    // Strategy 2: Category-based recommendations
    const categoryProducts = products.filter((p) => p.category === selectedProd.category && p.sku !== selectedProduct)
    categoryProducts.forEach((p) => {
      // Check if already recommended
      if (!recs.some((r) => r.product.sku === p.sku)) {
        recs.push({
          product: p,
          weight: 0.05,
          reason: "Same category as selected product",
          confidence: 60,
        })
      }
    })

    // Strategy 3: Price-range based recommendations
    const priceRange = selectedProd.price * 0.3
    const priceMatches = products.filter(
      (p) =>
        Math.abs(p.price - selectedProd.price) <= priceRange &&
        p.sku !== selectedProduct &&
        !recs.some((r) => r.product.sku === p.sku),
    )
    priceMatches.slice(0, 2).forEach((p) => {
      recs.push({
        product: p,
        weight: 0.04,
        reason: "Similar price point",
        confidence: 50,
      })
    })

    // Strategy 4: Low stock items that need promotion
    const lowStockItems = products.filter((p) => {
      const inv = inventoryStatus.get(p.sku)
      return (
        inv &&
        inv.qty_on_hand <= inv.reorder_threshold + 5 &&
        p.sku !== selectedProduct &&
        !recs.some((r) => r.product.sku === p.sku)
      )
    })
    lowStockItems.slice(0, 1).forEach((p) => {
      recs.push({
        product: p,
        weight: 0.08,
        reason: "Limited stock - encourage orders",
        confidence: 75,
      })
    })

    // Sort by confidence and weight
    const sortedRecs = recs.sort((a, b) => b.confidence - a.confidence || b.weight - a.weight)

    setRecommendations(sortedRecs)

    // Generate AI insights
    const selectedInv = inventoryStatus.get(selectedProduct)
    let insightText = ""

    if (recs.length === 0) {
      insightText = "No cross-sell opportunities identified yet. Consider adding more products to the database."
    } else {
      const topRec = sortedRecs[0]
      insightText = `Smart AI Insight: Customers who buy "${selectedProd.name}" also frequently purchase "${topRec.product.name}" (${topRec.confidence}% confidence). Bundle pricing could increase order value.`

      if (selectedInv && selectedInv.qty_on_hand <= selectedInv.reorder_threshold) {
        insightText += ` Also, "${selectedProd.name}" is running low on stock - prioritize replenishment.`
      }
    }

    setInsights(insightText)
  }, [selectedProduct, products, inventoryStatus])

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Dashboard
          </Link>
          <h1 className="text-3xl font-bold">AI Recommendation Engine</h1>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Product Selector */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Select Product</h2>
            <div className="space-y-2">
              {products.map((product) => {
                const inv = inventoryStatus.get(product.sku)
                const isLowStock = inv && inv.qty_on_hand <= inv.reorder_threshold

                return (
                  <button
                    key={product.sku}
                    onClick={() => setSelectedProduct(product.sku)}
                    className={`w-full text-left p-3 rounded-lg border transition relative ${
                      selectedProduct === product.sku
                        ? "border-primary bg-primary/10"
                        : "border-border bg-card hover:border-primary/50"
                    }`}
                  >
                    <p className="font-medium text-sm">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.sku}</p>
                    {isLowStock && <AlertCircle className="absolute top-2 right-2 w-4 h-4 text-destructive" />}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Recommendations Display */}
          <div className="lg:col-span-3 space-y-6">
            {selectedProduct && products.find((p) => p.sku === selectedProduct) && (
              <>
                {/* AI Insights */}
                {insights && (
                  <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
                    <div className="flex gap-3">
                      <Lightbulb className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm text-accent mb-1">AI Insight</p>
                        <p className="text-sm text-foreground">{insights}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Selected Product */}
                <div className="bg-card border border-border rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-2">
                    {products.find((p) => p.sku === selectedProduct)?.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {products.find((p) => p.sku === selectedProduct)?.description}
                  </p>
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Price</p>
                      <p className="text-2xl font-bold text-accent">
                        ₹{products.find((p) => p.sku === selectedProduct)?.price}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Category</p>
                      <p className="text-lg font-semibold">
                        {products.find((p) => p.sku === selectedProduct)?.category}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recommendations Grid */}
                <div>
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Recommended Products
                  </h2>
                  {recommendations.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {recommendations.map((rec, idx) => (
                        <div
                          key={idx}
                          className="bg-card border border-border rounded-lg overflow-hidden hover:border-accent/50 transition"
                        >
                          <div className="bg-muted h-32 flex items-center justify-center text-muted-foreground">
                            <img
                              src={rec.product.images[0] || "/placeholder.svg"}
                              alt={rec.product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold text-sm">{rec.product.name}</h4>
                              <div className="flex items-center gap-1 bg-accent/20 px-2 py-1 rounded">
                                <Star className="w-3 h-3 text-accent" fill="currentColor" />
                                <span className="text-xs font-semibold text-accent">{rec.confidence}%</span>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground mb-1">{rec.product.sku}</p>
                            <p className="text-xs bg-primary/10 text-primary px-2 py-1 rounded inline-block mb-3">
                              {rec.reason}
                            </p>
                            <p className="text-sm font-bold text-accent mb-3">₹{rec.product.price}</p>
                            <button className="w-full bg-primary text-primary-foreground py-2 rounded-lg hover:opacity-90 transition text-sm font-medium">
                              Add to Order
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-card border border-border rounded-lg p-6 text-center text-muted-foreground">
                      No recommendations available for this product yet.
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
