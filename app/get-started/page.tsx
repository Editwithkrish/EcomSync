"use client"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function GetStartedPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl font-bold mb-4">Start Your Free Trial</h1>
        <p className="text-muted-foreground mb-8">
          Welcome to EcomSync. Explore products, manage inventory, and see analytics — no credit card required.
        </p>
        <div className="flex justify-center gap-4">
          <Button asChild size="lg">
            <Link href="/products">Go to Products</Link>
          </Button>
          <Button variant="outline" asChild size="lg">
            <Link href="/inventory">View Inventory</Link>
          </Button>
        </div>
      </section>
    </main>
  )
}