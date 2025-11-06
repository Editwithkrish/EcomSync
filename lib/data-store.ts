// In-memory data store with hash table for inventory and B+ Tree-like indexing
import type { Product, Inventory, Warehouse, Supplier, RouteEdge, RecommendationEdge, Order } from "./types"

// Simple localStorage-backed persistence for client-side usage
const STORAGE_KEY = "nova-data-store-v1"
const isBrowser = typeof window !== "undefined"

class DataStore {
  private products: Map<string, Product> = new Map()
  private inventory: Map<string, Inventory> = new Map()
  private warehouses: Map<string, Warehouse> = new Map()
  private suppliers: Map<string, Supplier> = new Map()
  private routes: RouteEdge[] = []
  private recommendations: RecommendationEdge[] = []
  private orders: Map<string, Order> = new Map()

  // B+ Tree-like indexes for range queries
  private productsByCategory: Map<string, Set<string>> = new Map()
  private productsByPriceRange: Map<string, Set<string>> = new Map()
  private productsByName: Map<string, Set<string>> = new Map()

  // Initialize with sample data or load from localStorage
  constructor() {
    if (isBrowser) {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        try {
          this.loadFromStorage(JSON.parse(raw))
          return
        } catch (e) {
          // Fallback to sample data on decode issues
          console.warn("Failed to load persisted store; using samples.")
        }
      }
    }
    this.initializeSampleData()
    this.saveToStorage()
  }

  private initializeSampleData() {
    // Sample products
    const products: Product[] = [
      {
        sku: "SKU10001",
        name: "Classic Cotton T-Shirt",
        description: "High-quality comfortable cotton t-shirt",
        category: "Apparel",
        brand: "AcmeCloth",
        price: 399,
        attributes: { color: "white", size: "M" },
        images: ["/cotton-tshirt.jpg"],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        sku: "SKU20002",
        name: "Wireless Earbuds X1",
        description: "Premium sound quality wireless earbuds",
        category: "Electronics",
        brand: "SoundMax",
        price: 2499,
        attributes: { color: "black", battery_hrs: "8" },
        images: ["/wireless-earbuds.png"],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        sku: "SKU30003",
        name: "Running Shoes Pro",
        description: "Professional grade running shoes",
        category: "Footwear",
        brand: "AcmeSports",
        price: 5999,
        attributes: { color: "blue", size: "10" },
        images: ["/running-shoes.jpg"],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]

    products.forEach((p) => {
      this.products.set(p.sku, p)
      this.indexProduct(p)
    })

    // Sample inventory
    const inventory: Inventory[] = [
      {
        sku: "SKU10001",
        warehouse_id: "WH1",
        qty_on_hand: 120,
        qty_reserved: 20,
        reorder_threshold: 20,
        reorder_quantity: 100,
        last_updated: new Date().toISOString(),
      },
      {
        sku: "SKU20002",
        warehouse_id: "WH2",
        qty_on_hand: 50,
        qty_reserved: 5,
        reorder_threshold: 10,
        reorder_quantity: 50,
        last_updated: new Date().toISOString(),
      },
      {
        sku: "SKU30003",
        warehouse_id: "WH1",
        qty_on_hand: 8,
        qty_reserved: 2,
        reorder_threshold: 15,
        reorder_quantity: 50,
        last_updated: new Date().toISOString(),
      },
    ]

    inventory.forEach((inv) => {
      this.inventory.set(`${inv.sku}:${inv.warehouse_id}`, inv)
    })

    // Sample warehouses
    const warehouses: Warehouse[] = [
      {
        id: "WH1",
        name: "Pune Warehouse",
        location: { lat: 18.5204, lng: 73.8567, address: "Pune, Maharashtra" },
        capacity: 10000,
        operational_hours: "24/7",
      },
      {
        id: "WH2",
        name: "Bangalore Hub",
        location: { lat: 12.9716, lng: 77.5946, address: "Bengaluru, Karnataka" },
        capacity: 8000,
        operational_hours: "24/7",
      },
    ]

    warehouses.forEach((w) => this.warehouses.set(w.id, w))

    // Sample suppliers
    const suppliers: Supplier[] = [
      {
        id: "SUP1",
        name: "Acme Textile Mills",
        lead_time_days: 7,
        contact: { email: "sales@acmetextile.com", phone: "+91-999-000-1111" },
        product_skus: ["SKU10001"],
      },
      {
        id: "SUP2",
        name: "SoundMax Electronics",
        lead_time_days: 14,
        contact: { email: "supply@soundmax.com", phone: "+91-999-000-2222" },
        product_skus: ["SKU20002"],
      },
    ]

    suppliers.forEach((s) => this.suppliers.set(s.id, s))

    // Sample routes
    this.routes = [
      { from_node: "SUP1", to_node: "WH1", distance_km: 250, time_minutes: 240, cost: 1500, capacity: 5000 },
      { from_node: "WH1", to_node: "WH2", distance_km: 840, time_minutes: 720, cost: 4200, capacity: 2000 },
      { from_node: "SUP2", to_node: "WH2", distance_km: 500, time_minutes: 360, cost: 2500, capacity: 1000 },
    ]

    // Sample recommendations
    this.recommendations = [
      { sku_a: "SKU10001", sku_b: "SKU30003", weight: 0.08 },
      { sku_a: "SKU20002", sku_b: "SKU10001", weight: 0.04 },
    ]
  }

  private saveToStorage() {
    if (!isBrowser) return
    const payload = {
      products: Array.from(this.products.values()),
      inventory: Array.from(this.inventory.values()),
      warehouses: Array.from(this.warehouses.values()),
      suppliers: Array.from(this.suppliers.values()),
      routes: this.routes,
      recommendations: this.recommendations,
      orders: Array.from(this.orders.values()),
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch (e) {
      console.warn("Failed to persist store:", e)
    }
  }

  private loadFromStorage(data: any) {
    // Basic shape validation and reconstruction of maps and indexes
    const products: Product[] = Array.isArray(data?.products) ? data.products : []
    const inventory: Inventory[] = Array.isArray(data?.inventory) ? data.inventory : []
    const warehouses: Warehouse[] = Array.isArray(data?.warehouses) ? data.warehouses : []
    const suppliers: Supplier[] = Array.isArray(data?.suppliers) ? data.suppliers : []
    const routes: RouteEdge[] = Array.isArray(data?.routes) ? data.routes : []
    const recommendations: RecommendationEdge[] = Array.isArray(data?.recommendations) ? data.recommendations : []
    const orders: Order[] = Array.isArray(data?.orders) ? data.orders : []

    this.products.clear()
    this.inventory.clear()
    this.warehouses.clear()
    this.suppliers.clear()
    this.orders.clear()
    this.productsByCategory.clear()
    this.productsByName.clear()

    products.forEach((p) => {
      this.products.set(p.sku, p)
      this.indexProduct(p)
    })
    inventory.forEach((inv) => this.inventory.set(`${inv.sku}:${inv.warehouse_id}`, inv))
    warehouses.forEach((w) => this.warehouses.set(w.id, w))
    suppliers.forEach((s) => this.suppliers.set(s.id, s))
    orders.forEach((o) => this.orders.set(o.order_id, o))
    this.routes = routes
    this.recommendations = recommendations
  }

  private indexProduct(product: Product) {
    const category = product.category.toLowerCase()
    if (!this.productsByCategory.has(category)) {
      this.productsByCategory.set(category, new Set())
    }
    this.productsByCategory.get(category)!.add(product.sku)

    const nameKey = product.name.toLowerCase().substring(0, 3)
    if (!this.productsByName.has(nameKey)) {
      this.productsByName.set(nameKey, new Set())
    }
    this.productsByName.get(nameKey)!.add(product.sku)
  }

  private unindexProduct(product: Product) {
    const category = product.category.toLowerCase()
    const nameKey = product.name.toLowerCase().substring(0, 3)
    if (this.productsByCategory.has(category)) {
      this.productsByCategory.get(category)!.delete(product.sku)
      if (this.productsByCategory.get(category)!.size === 0) {
        this.productsByCategory.delete(category)
      }
    }
    if (this.productsByName.has(nameKey)) {
      this.productsByName.get(nameKey)!.delete(product.sku)
      if (this.productsByName.get(nameKey)!.size === 0) {
        this.productsByName.delete(nameKey)
      }
    }
  }

  // Product operations
  getProduct(sku: string): Product | undefined {
    return this.products.get(sku)
  }

  getAllProducts(): Product[] {
    return Array.from(this.products.values())
  }

  searchProducts(query: string, category?: string, maxPrice?: number): Product[] {
    let results = Array.from(this.products.values())

    if (query) {
      const lowerQuery = query.toLowerCase()
      results = results.filter((p) => p.name.toLowerCase().includes(lowerQuery) || p.sku.includes(query))
    }

    if (category) {
      results = results.filter((p) => p.category.toLowerCase() === category.toLowerCase())
    }

    if (maxPrice) {
      results = results.filter((p) => p.price <= maxPrice)
    }

    return results.sort((a, b) => a.price - b.price)
  }

  // Create a new product (ensures unique SKU and indexes)
  addProduct(input: Omit<Product, "created_at" | "updated_at"> & Partial<Pick<Product, "created_at" | "updated_at">>): Product {
    const sku = input.sku
    if (this.products.has(sku)) {
      throw new Error("SKU already exists")
    }
    const now = new Date().toISOString()
    const product: Product = {
      ...input,
      created_at: input.created_at || now,
      updated_at: input.updated_at || now,
    }
    this.products.set(sku, product)
    this.indexProduct(product)
    this.saveToStorage()
    return product
  }

  // Update an existing product (partial update)
  updateProduct(sku: string, changes: Partial<Product>): Product {
    const existing = this.products.get(sku)
    if (!existing) {
      throw new Error("Product not found")
    }

    if (changes.sku && changes.sku !== sku) {
      throw new Error("SKU cannot be changed")
    }

    const updated: Product = {
      ...existing,
      ...changes,
      updated_at: new Date().toISOString(),
    }

    if (
      (changes.name && changes.name !== existing.name) ||
      (changes.category && changes.category !== existing.category)
    ) {
      this.unindexProduct(existing)
      this.indexProduct(updated)
    }

    this.products.set(sku, updated)
    this.saveToStorage()
    return updated
  }

  // Delete a product. Prevent deletion if inventory records exist for data integrity.
  deleteProduct(sku: string): boolean {
    const hasInventory = Array.from(this.inventory.keys()).some((key) => key.startsWith(`${sku}:`))
    if (hasInventory) {
      throw new Error("Cannot delete product with existing inventory records")
    }

    const existing = this.products.get(sku)
    if (!existing) return false
    this.unindexProduct(existing)
    const deleted = this.products.delete(sku)
    this.saveToStorage()
    return deleted
  }

  // Inventory operations (O(1) hash table lookup)
  getInventory(sku: string, warehouse_id: string): Inventory | undefined {
    return this.inventory.get(`${sku}:${warehouse_id}`)
  }

  updateInventory(sku: string, warehouse_id: string, qty_change: number): boolean {
    const key = `${sku}:${warehouse_id}`
    const inv = this.inventory.get(key)
    if (!inv) return false
    inv.qty_on_hand += qty_change
    inv.last_updated = new Date().toISOString()
    this.saveToStorage()
    return true
  }

  getWarehouse(id: string): Warehouse | undefined {
    return this.warehouses.get(id)
  }

  getAllWarehouses(): Warehouse[] {
    return Array.from(this.warehouses.values())
  }

  getRoutes(): RouteEdge[] {
    return this.routes
  }

  getRecommendations(sku: string): RecommendationEdge[] {
    return this.recommendations.filter((r) => r.sku_a === sku || r.sku_b === sku)
  }

  getDashboardMetrics() {
    const all_products = this.getAllProducts()
    const low_stock = Array.from(this.inventory.values()).filter((inv) => inv.qty_on_hand <= inv.reorder_threshold)

    const top_sellers = all_products
      .map((p) => {
        const inv = this.getInventory(p.sku, "WH1")
        return { sku: p.sku, name: p.name, qty: inv?.qty_on_hand || 0 }
      })
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5)

    const inventory_value = Array.from(this.inventory.values()).reduce((sum, inv) => {
      const product = this.getProduct(inv.sku)
      return sum + (product?.price || 0) * inv.qty_on_hand
    }, 0)

    return {
      total_products: all_products.length,
      low_stock_count: low_stock.length,
      top_sellers,
      pending_replenishments: low_stock.length,
      inventory_value,
    }
  }
}

// Singleton instance
export const dataStore = new DataStore()
