"use client"

import { Card } from "@/components/ui/card"

const testimonials = [
  {
    quote: "EcomSync transformed our supply chain management. We reduced costs by 35% in just 3 months.",
    author: "Sarah Johnson",
    role: "CEO, RetailPro",
    avatar: "👤",
  },
  {
    quote: "The AI recommendations increased our conversion rate by 42%. Best investment we made.",
    author: "Michael Chen",
    role: "Head of E-commerce, TechMart",
    avatar: "👤",
  },
  {
    quote: "Real-time inventory sync saved us from overselling disasters. Game changer!",
    author: "Emma Rodriguez",
    role: "Operations Manager, FashionHub",
    avatar: "👤",
  },
]

export default function Testimonials() {
  return (
    <section className="py-20 md:py-32 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Trusted by Leading E-commerce Brands</h2>
          <p className="text-lg text-muted-foreground">See how businesses like yours are using EcomSync to scale</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, idx) => (
            <Card key={idx} className="p-6 border border-border">
              <p className="text-foreground mb-4 leading-relaxed">"{testimonial.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-xl">
                  {testimonial.avatar}
                </div>
                <div>
                  <p className="font-semibold text-sm">{testimonial.author}</p>
                  <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
