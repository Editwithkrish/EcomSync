"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import type { Warehouse, Supplier, RouteEdge } from "@/lib/types"
import { dataStore } from "@/lib/data-store"
import { WeightedGraph } from "@/lib/dsa-core"
import { ArrowLeft, MapPin, Truck, Zap } from "lucide-react"

interface RouteResult {
  path: string[]
  cost: number
  distance: number
  time: number
}

export default function SupplyChain() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [routes, setRoutes] = useState<RouteEdge[]>([])
  const [graph, setGraph] = useState<WeightedGraph | null>(null)

  // Route planner state
  const [fromNode, setFromNode] = useState("SUP1")
  const [toNode, setToNode] = useState("WH1")
  const [optimizeBy, setOptimizeBy] = useState<"cost" | "time" | "distance">("cost")
  const [calculatedRoute, setCalculatedRoute] = useState<RouteResult | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const loadData = () => {
      const whs = dataStore.getAllWarehouses()
      setWarehouses(whs)

      const sups = Array.from({ length: 2 }, (_, i) => {
        const id = `SUP${i + 1}`
        const allSuppliers = dataStore["suppliers"] as Map<string, any>
        return allSuppliers.get(id)
      }).filter(Boolean)
      setSuppliers(sups)

      const routeList = dataStore.getRoutes()
      setRoutes(routeList)

      // Build weighted graph for route optimization
      const newGraph = new WeightedGraph()

      // Add all nodes
      whs.forEach((w) => newGraph.addNode(w.id))
      sups.forEach((s) => newGraph.addNode(s.id))

      // Add edges
      routeList.forEach((route) => {
        newGraph.addEdge(
          route.from_node,
          route.to_node,
          route.cost,
          route.distance_km,
          route.time_minutes,
          route.capacity,
        )
      })

      setGraph(newGraph)
    }

    loadData()
  }, [])

  const handleCalculateRoute = async () => {
    if (!graph) return

    setLoading(true)
    try {
      // Simulate async calculation
      await new Promise((resolve) => setTimeout(resolve, 300))

      // Get routes between from and to nodes
      const allRoutes = dataStore.getRoutes()

      // Find route details for multiple paths
      interface PathData {
        path: string[]
        cost: number
        distance: number
        time: number
      }
      const possiblePaths: PathData[] = []

      // Direct path if exists
      const directRoute = allRoutes.find((r) => r.from_node === fromNode && r.to_node === toNode)
      if (directRoute) {
        possiblePaths.push({
          path: [fromNode, toNode],
          cost: directRoute.cost,
          distance: directRoute.distance_km,
          time: directRoute.time_minutes,
        })
      }

      // Try one-hop paths (through an intermediate node)
      allRoutes.forEach((firstRoute) => {
        if (firstRoute.from_node === fromNode) {
          const secondRoute = allRoutes.find((r) => r.from_node === firstRoute.to_node && r.to_node === toNode)
          if (secondRoute) {
            possiblePaths.push({
              path: [fromNode, firstRoute.to_node, toNode],
              cost: firstRoute.cost + secondRoute.cost,
              distance: firstRoute.distance_km + secondRoute.distance_km,
              time: firstRoute.time_minutes + secondRoute.time_minutes,
            })
          }
        }
      })

      // Sort by optimization criteria
      const sortedPaths = possiblePaths.sort((a, b) => {
        if (optimizeBy === "cost") return a.cost - b.cost
        if (optimizeBy === "time") return a.time - b.time
        return a.distance - b.distance
      })

      if (sortedPaths.length > 0) {
        setCalculatedRoute(sortedPaths[0])
      } else {
        setCalculatedRoute(null)
      }
    } finally {
      setLoading(false)
    }
  }

  const allNodes = [
    ...warehouses.map((w) => ({ id: w.id, name: w.name, type: "warehouse" })),
    ...suppliers.map((s) => ({ id: s.id, name: s.name, type: "supplier" })),
  ]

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
          <h1 className="text-3xl font-bold">Supply Chain Network</h1>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Nodes */}
          <div>
            {/* Warehouses */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Warehouses
              </h2>
              <div className="space-y-3">
                {warehouses.map((wh) => (
                  <div
                    key={wh.id}
                    className="bg-card border border-border rounded-lg p-4 hover:border-primary/50 transition"
                  >
                    <h3 className="font-semibold text-sm">{wh.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{wh.location.address}</p>
                    <p className="text-xs text-muted-foreground mt-1">Capacity: {wh.capacity} units</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Suppliers */}
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Truck className="w-5 h-5 text-accent" />
                Suppliers
              </h2>
              <div className="space-y-3">
                {suppliers.map((sup) => (
                  <div
                    key={sup.id}
                    className="bg-card border border-border rounded-lg p-4 hover:border-accent/50 transition"
                  >
                    <h3 className="font-semibold text-sm">{sup.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">Lead time: {sup.lead_time_days} days</p>
                    <p className="text-xs text-muted-foreground">Products: {sup.product_skus.length}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel - Routes & Network */}
          <div className="lg:col-span-2 space-y-8">
            {/* Network Visualization */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Network Map</h2>
              <svg viewBox="0 0 500 400" className="w-full border border-border/50 rounded-lg bg-background/50">
                {/* Draw routes as lines */}
                {routes.map((route, idx) => {
                  const fromNode = allNodes.find((n) => n.id === route.from_node)
                  const toNode = allNodes.find((n) => n.id === route.to_node)
                  if (!fromNode || !toNode) return null

                  const fromX = fromNode.type === "warehouse" ? 150 : 80
                  const fromY =
                    100 +
                    (warehouses.findIndex((w) => w.id === fromNode.id) * 80 ||
                      suppliers.findIndex((s) => s.id === fromNode.id) * 80)
                  const toX = toNode.type === "warehouse" ? 380 : 420
                  const toY =
                    100 +
                    (warehouses.findIndex((w) => w.id === toNode.id) * 80 ||
                      suppliers.findIndex((s) => s.id === toNode.id) * 80)

                  return (
                    <g key={idx}>
                      <line x1={fromX} y1={fromY} x2={toX} y2={toY} stroke="var(--border)" strokeWidth="2" />
                      <text
                        x={(fromX + toX) / 2}
                        y={(fromY + toY) / 2 - 5}
                        fontSize="11"
                        fill="var(--muted-foreground)"
                        textAnchor="middle"
                      >
                        ₹{route.cost}
                      </text>
                    </g>
                  )
                })}

                {/* Draw warehouse nodes */}
                {warehouses.map((wh, idx) => {
                  const x = 150
                  const y = 100 + idx * 80
                  return (
                    <g key={wh.id}>
                      <circle
                        cx={x}
                        cy={y}
                        r="25"
                        fill="var(--primary)"
                        opacity="0.2"
                        stroke="var(--primary)"
                        strokeWidth="2"
                      />
                      <text
                        x={x}
                        y={y + 5}
                        fontSize="12"
                        fill="var(--foreground)"
                        textAnchor="middle"
                        fontWeight="bold"
                      >
                        {wh.id}
                      </text>
                    </g>
                  )
                })}

                {/* Draw supplier nodes */}
                {suppliers.map((sup, idx) => {
                  const x = 380
                  const y = 100 + idx * 80
                  return (
                    <g key={sup.id}>
                      <circle
                        cx={x}
                        cy={y}
                        r="25"
                        fill="var(--accent)"
                        opacity="0.2"
                        stroke="var(--accent)"
                        strokeWidth="2"
                      />
                      <text
                        x={x}
                        y={y + 5}
                        fontSize="12"
                        fill="var(--foreground)"
                        textAnchor="middle"
                        fontWeight="bold"
                      >
                        {sup.id}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>

            {/* Routes Table */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Network Routes</h2>
              <div className="space-y-4">
                {routes.map((route, idx) => (
                  <div key={idx} className="p-4 bg-background rounded-lg border border-border/50">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex-1">
                        <p className="font-semibold text-sm">
                          {route.from_node} → {route.to_node}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs">Distance</p>
                        <p className="font-semibold">{route.distance_km} km</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Time</p>
                        <p className="font-semibold">{route.time_minutes} min</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Cost</p>
                        <p className="font-semibold">₹{route.cost}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Capacity</p>
                        <p className="font-semibold">{route.capacity} units</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Route Planner */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-accent" />
                Route Planner
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">From</label>
                  <select
                    value={fromNode}
                    onChange={(e) => setFromNode(e.target.value)}
                    className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {allNodes.map((node) => (
                      <option key={node.id} value={node.id}>
                        {node.id} - {node.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">To</label>
                  <select
                    value={toNode}
                    onChange={(e) => setToNode(e.target.value)}
                    className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {allNodes.map((node) => (
                      <option key={node.id} value={node.id}>
                        {node.id} - {node.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Optimize By</label>
                  <select
                    value={optimizeBy}
                    onChange={(e) => setOptimizeBy(e.target.value as "cost" | "time" | "distance")}
                    className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="cost">Cost (Cheapest)</option>
                    <option value="time">Time (Fastest)</option>
                    <option value="distance">Distance (Shortest)</option>
                  </select>
                </div>
                <button
                  onClick={handleCalculateRoute}
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground py-2 rounded-lg hover:opacity-90 transition font-medium disabled:opacity-50"
                >
                  {loading ? "Calculating..." : "Calculate Best Route"}
                </button>

                {/* Route Result */}
                {calculatedRoute && (
                  <div className="mt-6 p-4 bg-accent/10 border border-accent/30 rounded-lg">
                    <h4 className="font-semibold text-accent mb-3">Optimal Route Found</h4>
                    <div className="space-y-2 text-sm mb-3">
                      <p className="flex items-center gap-2">
                        <span className="font-semibold">Path:</span>
                        <span className="font-mono">{calculatedRoute.path.join(" → ")}</span>
                      </p>
                      <p>
                        <span className="font-semibold">Distance:</span> {calculatedRoute.distance} km
                      </p>
                      <p>
                        <span className="font-semibold">Time:</span> {calculatedRoute.time} minutes
                      </p>
                      <p>
                        <span className="font-semibold">Cost:</span> ₹{calculatedRoute.cost}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
