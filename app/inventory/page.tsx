"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import type { Inventory, Product } from "@/lib/types"
import { dataStore } from "@/lib/data-store"
import { ArrowLeft, Plus, Minus } from "lucide-react"

export default function InventoryManagement() {
  const [products, setProducts] = useState<Product[]>([])
  const [inventoryData, setInventoryData] = useState<Map<string, Inventory>>(new Map())
  const [selectedWarehouse, setSelectedWarehouse] = useState("WH1")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const productList: Product[] = dataStore.getAllProducts()
        setProducts(productList)

        // Load inventory for all products in selected warehouse
        const invMap = new Map<string, Inventory>()
        productList.forEach((p) => {
          const inv = dataStore.getInventory(p.sku, selectedWarehouse)
          if (inv) {
            invMap.set(p.sku, inv)
          }
        })
        setInventoryData(invMap)
      } catch (error) {
        console.error("Failed to load inventory:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [selectedWarehouse])

  const handleAdjustQuantity = async (sku: string, change: number) => {
    try {
      const success = dataStore.updateInventory(sku, selectedWarehouse, change)
      if (!success) throw new Error("Failed to adjust inventory")
      const updated = dataStore.getInventory(sku, selectedWarehouse)
      if (updated) {
        const newMap = new Map(inventoryData)
        newMap.set(sku, updated)
        setInventoryData(newMap)
      }
    } catch (error) {
      console.error("Adjustment failed:", error)
    }
  }

  const warehouses = dataStore.getAllWarehouses()
  const getLowStockStatus = (inv: Inventory) => {
    if (inv.qty_on_hand <= inv.reorder_threshold) return "critical"
    if (inv.qty_on_hand <= inv.reorder_threshold + 10) return "warning"
    return "ok"
  }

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
          <h1 className="text-3xl font-bold">Inventory Management</h1>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Warehouse Selector */}
        <div className="bg-card border border-border rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Select Warehouse</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {warehouses.map((wh) => (
              <button
                key={wh.id}
                onClick={() => setSelectedWarehouse(wh.id)}
                className={`p-4 rounded-lg border transition text-left ${
                  selectedWarehouse === wh.id
                    ? "border-primary bg-primary/10"
                    : "border-border bg-background hover:border-primary/50"
                }`}
              >
                <h3 className="font-semibold">{wh.name}</h3>
                <p className="text-sm text-muted-foreground">{wh.location.address}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Inventory Table */}
        {loading ? (
          <div className="text-center py-12">Loading inventory...</div>
        ) : (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-background/50">
                    <th className="px-6 py-4 text-left text-sm font-semibold">SKU</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Product Name</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">On Hand</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Reserved</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Available</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Threshold</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Status</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const inv = inventoryData.get(product.sku)
                    if (!inv) return null

                    const available = inv.qty_on_hand - inv.qty_reserved
                    const status = getLowStockStatus(inv)

                    return (
                      <tr key={product.sku} className="border-b border-border hover:bg-background/50 transition">
                        <td className="px-6 py-4 text-sm font-medium text-muted-foreground">{product.sku}</td>
                        <td className="px-6 py-4 text-sm">{product.name}</td>
                        <td className="px-6 py-4 text-center text-sm font-semibold">{inv.qty_on_hand}</td>
                        <td className="px-6 py-4 text-center text-sm text-muted-foreground">{inv.qty_reserved}</td>
                        <td className="px-6 py-4 text-center text-sm font-semibold">{available}</td>
                        <td className="px-6 py-4 text-center text-sm">{inv.reorder_threshold}</td>
                        <td className="px-6 py-4 text-center">
                          <span
                            className={`text-xs font-semibold px-2 py-1 rounded ${
                              status === "critical"
                                ? "bg-destructive/20 text-destructive"
                                : status === "warning"
                                  ? "bg-yellow-500/20 text-yellow-500"
                                  : "bg-green-500/20 text-green-500"
                            }`}
                          >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleAdjustQuantity(product.sku, -1)}
                              className="p-1 rounded hover:bg-destructive/20 transition"
                            >
                              <Minus className="w-4 h-4 text-destructive" />
                            </button>
                            <button
                              onClick={() => handleAdjustQuantity(product.sku, 1)}
                              className="p-1 rounded hover:bg-green-500/20 transition"
                            >
                              <Plus className="w-4 h-4 text-green-500" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
