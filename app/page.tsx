"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import type { DashboardMetrics } from "@/lib/types"
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts"
import { AlertTriangle, Package, TrendingUp, Truck, Zap, ArrowUpRight } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import PageHeader from "@/components/layout/page-header"
import { dataStore } from "@/lib/data-store"

export default function Dashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadMetrics = () => {
      try {
        const data = dataStore.getDashboardMetrics()
        setMetrics(data)
      } catch (error) {
        console.error("Failed to load metrics:", error)
      } finally {
        setLoading(false)
      }
    }

    loadMetrics()
  }, [])

  const chartData = [
    { name: "Mon", sales: 2400, orders: 12 },
    { name: "Tue", sales: 1398, orders: 8 },
    { name: "Wed", sales: 9800, orders: 24 },
    { name: "Thu", sales: 3908, orders: 15 },
    { name: "Fri", sales: 4800, orders: 18 },
    { name: "Sat", sales: 3800, orders: 14 },
    { name: "Sun", sales: 4300, orders: 16 },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader title="Dashboard" description="Real-time supply chain metrics and inventory overview" />

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading metrics...</div>
        ) : metrics ? (
          <>
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              {/* Total Products */}
              <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Products</p>
                    <p className="text-2xl sm:text-3xl font-bold">{metrics.total_products}</p>
                    <div className="flex items-center gap-1 mt-2 text-green-600 text-xs font-medium">
                      <ArrowUpRight className="w-3 h-3" />
                      <span>+12% vs last month</span>
                    </div>
                  </div>
                  <Package className="w-8 h-8 text-primary opacity-60" />
                </div>
              </div>

              {/* Low Stock Alerts */}
              <div className="bg-card border border-destructive/30 rounded-lg p-6 hover:border-destructive/60 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Low Stock Items</p>
                    <p className="text-2xl sm:text-3xl font-bold text-destructive">{metrics.low_stock_count}</p>
                    <div className="flex items-center gap-1 mt-2 text-destructive text-xs font-medium">
                      <AlertTriangle className="w-3 h-3" />
                      <span>Action required</span>
                    </div>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-destructive opacity-60" />
                </div>
              </div>

              {/* Pending Replenishments */}
              <div className="bg-card border border-border rounded-lg p-6 hover:border-accent/50 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Pending Replenishments</p>
                    <p className="text-2xl sm:text-3xl font-bold text-accent">{metrics.pending_replenishments}</p>
                    <div className="flex items-center gap-1 mt-2 text-accent text-xs font-medium">
                      <Truck className="w-3 h-3" />
                      <span>In transit</span>
                    </div>
                  </div>
                  <Truck className="w-8 h-8 text-accent opacity-60" />
                </div>
              </div>

              {/* Inventory Value */}
              <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Inventory Value</p>
                    <p className="text-2xl sm:text-3xl font-bold">₹{(metrics.inventory_value / 100000).toFixed(1)}L</p>
                    <div className="flex items-center gap-1 mt-2 text-green-600 text-xs font-medium">
                      <ArrowUpRight className="w-3 h-3" />
                      <span>+8.5%</span>
                    </div>
                  </div>
                  <TrendingUp className="w-8 h-8 text-primary opacity-60" />
                </div>
              </div>

              {/* System Health */}
              <div className="bg-card border border-green-500/30 rounded-lg p-6 hover:border-green-500/60 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">System Health</p>
                    <p className="text-2xl sm:text-3xl font-bold text-green-600">99.9%</p>
                    <div className="flex items-center gap-1 mt-2 text-green-600 text-xs font-medium">
                      <Zap className="w-3 h-3" />
                      <span>Optimal</span>
                    </div>
                  </div>
                  <Zap className="w-8 h-8 text-green-600 opacity-60" />
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* Sales Trend */}
              <div className="lg:col-span-2 bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Weekly Performance</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis stroke="var(--muted-foreground)" />
                    <YAxis stroke="var(--muted-foreground)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "0.5rem",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="sales" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="orders" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Top Sellers */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Top Sellers</h3>
                <div className="space-y-3">
                  {metrics.top_sellers.slice(0, 5).map((product, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-background rounded border border-border"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.sku}</p>
                      </div>
                      <span className="text-sm font-semibold text-accent ml-2">{product.qty}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/products"
                className="group bg-gradient-to-br from-primary to-primary/80 text-primary-foreground rounded-lg p-6 hover:shadow-lg transition"
              >
                <h4 className="text-lg font-semibold mb-2">Manage Catalog</h4>
                <p className="text-sm opacity-90 group-hover:opacity-100">Add, edit, and organize products</p>
              </Link>
              <Link
                href="/inventory"
                className="group bg-gradient-to-br from-accent to-accent/80 text-accent-foreground rounded-lg p-6 hover:shadow-lg transition"
              >
                <h4 className="text-lg font-semibold mb-2">Stock Levels</h4>
                <p className="text-sm opacity-90 group-hover:opacity-100">Monitor warehouse inventory</p>
              </Link>
              <Link
                href="/analytics"
                className="group bg-gradient-to-br from-secondary to-secondary/80 text-secondary-foreground rounded-lg p-6 hover:shadow-lg transition"
              >
                <h4 className="text-lg font-semibold mb-2">Analytics</h4>
                <p className="text-sm opacity-90 group-hover:opacity-100">View reports and insights</p>
              </Link>
            </div>
          </>
        ) : null}
      </main>
    </div>
  )
}
