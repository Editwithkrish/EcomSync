import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { dataStore } from "@/lib/data-store"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get("query") || ""
  const category = searchParams.get("category") || undefined
  const maxPrice = searchParams.get("maxPrice") ? Number.parseFloat(searchParams.get("maxPrice")!) : undefined

  const products = dataStore.searchProducts(query, category, maxPrice)
  return NextResponse.json(products)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const ProductCreateSchema = z.object({
      sku: z.string().min(1, "SKU is required"),
      name: z.string().min(1, "Name is required"),
      description: z.string().min(1, "Description is required"),
      category: z.string().min(1, "Category is required"),
      brand: z.string().min(1, "Brand is required"),
      price: z.number().int().nonnegative({ message: "Price must be a non-negative integer" }),
      attributes: z.record(z.string()),
      images: z.array(z.string()).default([]),
    })

    const input = ProductCreateSchema.parse(body)

    const created = dataStore.addProduct(input)
    return NextResponse.json(created, { status: 201 })
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: err.flatten() }, { status: 400 })
    }
    const message = typeof err?.message === "string" ? err.message : "Failed to create product"
    const status = message.includes("SKU already exists") ? 409 : 500
    return NextResponse.json({ error: message }, { status })
  }
}
