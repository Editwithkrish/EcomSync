export interface Product {
  sku: string
  name: string
  description: string
  category: string
  brand: string
  price: number
  attributes: Record<string, string>
  images: string[]
  created_at: string
  updated_at: string
}

export interface Inventory {
  sku: string
  warehouse_id: string
  qty_on_hand: number
  qty_reserved: number
  reorder_threshold: number
  reorder_quantity: number
  last_updated: string
}

export interface Warehouse {
  id: string
  name: string
  location: {
    lat: number
    lng: number
    address: string
  }
  capacity: number
  operational_hours: string
}

export interface Supplier {
  id: string
  name: string
  lead_time_days: number
  contact: {
    email: string
    phone: string
  }
  product_skus: string[]
}

export interface RouteEdge {
  from_node: string
  to_node: string
  distance_km: number
  time_minutes: number
  cost: number
  capacity: number
}

export interface RecommendationEdge {
  sku_a: string
  sku_b: string
  weight: number
}

export interface Order {
  order_id: string
  items: Array<{
    sku: string
    qty: number
    unit_price: number
  }>
  shipping_warehouse: string
  status: "created" | "processing" | "shipped" | "delivered" | "cancelled"
  created_at: string
  updated_at: string
}

export interface DashboardMetrics {
  total_products: number
  low_stock_count: number
  top_sellers: Array<{ sku: string; name: string; qty: number }>
  pending_replenishments: number
  inventory_value: number
}
