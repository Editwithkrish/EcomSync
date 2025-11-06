import { type NextRequest, NextResponse } from "next/server"
import { dataStore } from "@/lib/data-store"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const sku = searchParams.get("sku")
  const warehouse_id = searchParams.get("warehouse_id")

  if (!sku || !warehouse_id) {
    return NextResponse.json({ error: "Missing sku or warehouse_id" }, { status: 400 })
  }

  const inventory = dataStore.getInventory(sku, warehouse_id)
  if (!inventory) {
    return NextResponse.json({ error: "Inventory not found" }, { status: 404 })
  }

  return NextResponse.json(inventory)
}

export async function POST(request: NextRequest) {
  const { sku, warehouse_id, qty_change } = await request.json()

  if (!sku || !warehouse_id || qty_change === undefined) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  const success = dataStore.updateInventory(sku, warehouse_id, qty_change)
  if (!success) {
    return NextResponse.json({ error: "Failed to update inventory" }, { status: 400 })
  }

  const updated = dataStore.getInventory(sku, warehouse_id)
  return NextResponse.json(updated)
}
