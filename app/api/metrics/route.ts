import { NextResponse } from "next/server"
import { dataStore } from "@/lib/data-store"

export async function GET() {
  const metrics = dataStore.getDashboardMetrics()
  return NextResponse.json(metrics)
}
