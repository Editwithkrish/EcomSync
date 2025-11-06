"use client"

import { Card } from "@/components/ui/card"

const features = [
  {
    title: "B+ Tree Indexing",
    description: "Lightning-fast product catalog searches and queries with efficient indexing",
    icon: "⚡",
  },
  {
    title: "Real-time Inventory",
    description: "Hash table-based inventory tracking with instant stock updates",
    icon: "📦",
  },
  {
    title: "Supply Chain Optimization",
    description: "Weighted graph algorithms for optimal supply chain routing",
    icon: "🗺️",
  },
  {
    title: "AI Recommendations",
    description: "Machine learning-powered product recommendations for better conversions",
    icon: "🤖",
  },
  {
    title: "Multi-tenancy Support",
    description: "Serve multiple vendors on a single platform safely",
    icon: "🏢",
  },
  {
    title: "Advanced Analytics",
    description: "Deep insights into sales, inventory, and customer behavior",
    icon: "📊",
  },
]

export default function Features() {
  return (
    <section id="features" className="py-20 md:py-32 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Built on Advanced Technology</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            EcomSync leverages sophisticated data structures and algorithms to deliver enterprise-grade e-commerce
            infrastructure.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <Card key={idx} className="p-6 border border-border hover:border-primary/50 transition">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
