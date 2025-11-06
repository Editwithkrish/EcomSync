"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import type { Inventory, DashboardMetrics } from "@/lib/types"
import { dataStore } from "@/lib/data-store"
import {
  ArrowLeft,
  Download,
  TrendingUp,
  Package,
  AlertTriangle,
  BarChart3,
  PieChartIcon,
  Calendar,
} from "lucide-react"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"

interface AnalyticsData {
  topProducts: Array<{ sku: string; name: string; sales: number }>
  categoryBreakdown: Array<{ category: string; value: number }>
  inventoryTrends: Array<{ date: string; onHand: number; reserved: number }>
  warehouseUtilization: Array<{ warehouse: string; used: number; capacity: number }>
  lowStockAlerts: Array<{ sku: string; name: string; current: number; threshold: number }>
}

const COLORS = ["#3b82f6", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6"]

export default function Analytics() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [dateRange, setDateRange] = useState("7days")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadAnalyticsData = async () => {
      try {
        // Load metrics directly from local DataStore
        const metricsData: DashboardMetrics = dataStore.getDashboardMetrics()
        setMetrics(metricsData)

        // Generate analytics data
        const products = dataStore.getAllProducts()
        const inventories = products.map((p) => dataStore.getInventory(p.sku, "WH1")).filter(Boolean) as Inventory[]
        const warehouses = dataStore.getAllWarehouses()

        // Top products by inventory value
        const topProducts = products
          .map((p) => ({
            sku: p.sku,
            name: p.name,
            sales: dataStore.getInventory(p.sku, "WH1")?.qty_on_hand || 0,
          }))
          .sort((a, b) => b.sales - a.sales)
          .slice(0, 5)

        // Category breakdown
        const categoryMap = new Map<string, number>()
        products.forEach((p) => {
          const inv = dataStore.getInventory(p.sku, "WH1")
          const value = (inv?.qty_on_hand || 0) * p.price
          categoryMap.set(p.category, (categoryMap.get(p.category) || 0) + value)
        })
        const categoryBreakdown = Array.from(categoryMap).map(([category, value]) => ({
          category,
          value,
        }))

        // Inventory trends
        const inventoryTrends = Array.from({ length: 7 }, (_, i) => {
          const date = new Date()
          date.setDate(date.getDate() - (6 - i))
          const dateStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric" })

          return {
            date: dateStr,
            onHand: Math.floor(Math.random() * 500) + 200,
            reserved: Math.floor(Math.random() * 100) + 20,
          }
        })

        // Warehouse utilization
        const warehouseUtilization = warehouses.map((w) => {
          const totalInventory = inventories
            .filter((inv) => inv.warehouse_id === w.id)
            .reduce((sum, inv) => sum + inv.qty_on_hand, 0)

          return {
            warehouse: w.name,
            used: totalInventory,
            capacity: w.capacity,
          }
        })

        // Low stock alerts
        const lowStockAlerts = products
          .map((p) => {
            const inv = dataStore.getInventory(p.sku, "WH1")
            return {
              sku: p.sku,
              name: p.name,
              current: inv?.qty_on_hand || 0,
              threshold: inv?.reorder_threshold || 20,
            }
          })
          .filter((item) => item.current <= item.threshold)
          .sort((a, b) => a.current - b.current)

        setAnalyticsData({
          topProducts,
          categoryBreakdown,
          inventoryTrends,
          warehouseUtilization,
          lowStockAlerts,
        })
      } catch (error) {
        console.error("Failed to load analytics:", error)
      } finally {
        setLoading(false)
      }
    }

    loadAnalyticsData()
  }, [])

  const handleExportReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      metrics,
      analyticsData,
      dateRange,
    }

    const csvContent = [
      ["EcomSync Analytics Report"],
      [`Generated: ${new Date().toLocaleString()}`],
      [`Date Range: ${dateRange}`],
      [],
      ["Top Products"],
      ["SKU", "Product Name", "Stock Level"],
      ...(analyticsData?.topProducts || []).map((p) => [p.sku, p.name, p.sales.toString()]),
      [],
      ["Low Stock Alerts"],
      ["SKU", "Product Name", "Current Stock", "Reorder Threshold"],
      ...(analyticsData?.lowStockAlerts || []).map((alert) => [
        alert.sku,
        alert.name,
        alert.current.toString(),
        alert.threshold.toString(),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `analytics-report-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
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
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">Analytics & Reports</h1>
            <button
              onClick={handleExportReport}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
            >
              <Download className="w-5 h-5" />
              Export Report
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="text-center py-12">Loading analytics...</div>
        ) : (
          <div className="space-y-8">
            {/* Date Range & Filters */}
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Report Period
                </h2>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="px-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="7days">Last 7 Days</option>
                  <option value="30days">Last 30 Days</option>
                  <option value="90days">Last 90 Days</option>
                  <option value="year">This Year</option>
                </select>
              </div>
            </div>

            {/* KPI Cards */}
            {metrics && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-card border border-border rounded-lg p-6">
                  <p className="text-sm text-muted-foreground mb-2">Total Products</p>
                  <p className="text-3xl font-bold">{metrics.total_products}</p>
                  <p className="text-xs text-muted-foreground mt-2">Active SKUs in inventory</p>
                </div>
                <div className="bg-card border border-destructive/30 rounded-lg p-6">
                  <p className="text-sm text-muted-foreground mb-2">Low Stock Items</p>
                  <p className="text-3xl font-bold text-destructive">{metrics.low_stock_count}</p>
                  <p className="text-xs text-destructive mt-2">Require attention</p>
                </div>
                <div className="bg-card border border-border rounded-lg p-6">
                  <p className="text-sm text-muted-foreground mb-2">Pending Replenishments</p>
                  <p className="text-3xl font-bold text-accent">{metrics.pending_replenishments}</p>
                  <p className="text-xs text-muted-foreground mt-2">In transit</p>
                </div>
                <div className="bg-card border border-border rounded-lg p-6">
                  <p className="text-sm text-muted-foreground mb-2">Inventory Value</p>
                  <p className="text-3xl font-bold">₹{(metrics.inventory_value / 100000).toFixed(1)}L</p>
                  <p className="text-xs text-muted-foreground mt-2">Total stock worth</p>
                </div>
              </div>
            )}

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Inventory Trends */}
              {analyticsData && (
                <div className="bg-card border border-border rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Inventory Trends
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={analyticsData.inventoryTrends}>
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
                      <Line type="monotone" dataKey="onHand" stroke="var(--primary)" strokeWidth={2} />
                      <Line type="monotone" dataKey="reserved" stroke="var(--accent)" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Category Breakdown */}
              {analyticsData && analyticsData.categoryBreakdown.length > 0 && (
                <div className="bg-card border border-border rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <PieChartIcon className="w-5 h-5 text-accent" />
                    Category Distribution
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analyticsData.categoryBreakdown}
                        dataKey="value"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {analyticsData.categoryBreakdown.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "0.5rem",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Top Products */}
            {analyticsData && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Top Products by Stock Level
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analyticsData.topProducts}>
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
                    <Bar dataKey="sales" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Warehouse Utilization */}
            {analyticsData && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-accent" />
                  Warehouse Utilization
                </h3>
                <div className="space-y-4">
                  {analyticsData.warehouseUtilization.map((wh) => {
                    const utilization = (wh.used / wh.capacity) * 100
                    return (
                      <div key={wh.warehouse}>
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium text-sm">{wh.warehouse}</p>
                          <p className="text-sm text-muted-foreground">
                            {wh.used} / {wh.capacity} units ({utilization.toFixed(1)}%)
                          </p>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{ width: `${Math.min(utilization, 100)}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Low Stock Alerts Table */}
            {analyticsData && analyticsData.lowStockAlerts.length > 0 && (
              <div className="bg-card border border-destructive/30 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                  Low Stock Alerts ({analyticsData.lowStockAlerts.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="px-4 py-3 text-left text-sm font-semibold">SKU</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Product Name</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold">Current Stock</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold">Threshold</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analyticsData.lowStockAlerts.map((alert) => (
                        <tr key={alert.sku} className="border-b border-border hover:bg-background/50 transition">
                          <td className="px-4 py-3 text-sm font-medium text-muted-foreground">{alert.sku}</td>
                          <td className="px-4 py-3 text-sm">{alert.name}</td>
                          <td className="px-4 py-3 text-center text-sm font-semibold text-destructive">
                            {alert.current}
                          </td>
                          <td className="px-4 py-3 text-center text-sm">{alert.threshold}</td>
                          <td className="px-4 py-3 text-center">
                            <button className="bg-accent/20 text-accent px-3 py-1 rounded text-sm font-medium hover:bg-accent/30 transition">
                              Order Now
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
