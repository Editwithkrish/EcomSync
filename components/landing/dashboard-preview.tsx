"use client"

import { Card } from "@/components/ui/card"

export default function DashboardPreview() {
  return (
    <section id="demo" className="py-20 md:py-32 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Dashboard Interface</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get complete visibility into your e-commerce operations with real-time data and actionable insights.
          </p>
        </div>

        <div className="relative">
          <div className="bg-muted/50 rounded-2xl overflow-hidden border border-border">
            <img src="/dashboard-analytics-ecommerce-interface.jpg" alt="EcomSync Dashboard Preview" className="w-full h-auto" />
          </div>

          {/* Dashboard stats overlay */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 -mt-12 relative z-10 px-4">
            <Card className="p-4 bg-background border border-border">
              <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
              <p className="text-2xl font-bold">$2.4M</p>
              <p className="text-xs text-primary mt-1">↑ 12% this month</p>
            </Card>
            <Card className="p-4 bg-background border border-border">
              <p className="text-sm text-muted-foreground mb-1">Active Products</p>
              <p className="text-2xl font-bold">5,234</p>
              <p className="text-xs text-primary mt-1">↑ 8% this month</p>
            </Card>
            <Card className="p-4 bg-background border border-border">
              <p className="text-sm text-muted-foreground mb-1">Conversion Rate</p>
              <p className="text-2xl font-bold">3.8%</p>
              <p className="text-xs text-primary mt-1">↑ 0.5% this month</p>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
