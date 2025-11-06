"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function CTA() {
  return (
    <section className="py-20 md:py-32 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center bg-gradient-to-r from-primary/5 to-accent/5 rounded-2xl border border-primary/20 p-12 md:p-16">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to transform your e-commerce?</h2>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
          Join thousands of businesses already using EcomSync to streamline operations and boost revenue.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild>
            <Link href="/dashboard">Start Free Trial</Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="#contact">Contact Sales</Link>
          </Button>
        </div>

        <p className="text-sm text-muted-foreground mt-6">No credit card required. Full access for 14 days.</p>
      </div>
    </section>
  )
}
