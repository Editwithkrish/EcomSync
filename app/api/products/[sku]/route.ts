import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { dataStore } from "@/lib/data-store"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ sku: string }> }) {
  const { sku } = await params
  const product = dataStore.getProduct(sku)
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 })
  }
  return NextResponse.json(product)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ sku: string }> }) {
  try {
    const { sku } = await params
    const body = await req.json()

    const ProductUpdateSchema = z.object({
      name: z.string().min(1).optional(),
      description: z.string().min(1).optional(),
      category: z.string().min(1).optional(),
      brand: z.string().min(1).optional(),
      price: z.number().int().nonnegative().optional(),
      attributes: z.record(z.string()).optional(),
      images: z.array(z.string()).optional(),
    })

    const changes = ProductUpdateSchema.parse(body)
    const updated = dataStore.updateProduct(sku, changes)
    return NextResponse.json(updated)
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: err.flatten() }, { status: 400 })
    }
    const message = typeof err?.message === "string" ? err.message : "Failed to update product"
    const status = message.includes("not found") ? 404 : 500
    return NextResponse.json({ error: message }, { status })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ sku: string }> }) {
  try {
    const { sku } = await params
    const deleted = dataStore.deleteProduct(sku)
    if (!deleted) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch (err: any) {
    const message = typeof err?.message === "string" ? err.message : "Failed to delete product"
    const status = message.includes("inventory") ? 409 : 500
    return NextResponse.json({ error: message }, { status })
  }
}