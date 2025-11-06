"use client"
import Header from "@/components/header"
import Hero from "@/components/hero"
import Features from "@/components/features"
import DashboardPreview from "@/components/dashboard-preview"
import Testimonials from "@/components/testimonials"
import CTA from "@/components/cta"
import Footer from "@/components/footer"

export default function Home() {
  return (
    <main className="bg-background text-foreground">
      <Header />
      <Hero />
      <Features />
      <DashboardPreview />
      <Testimonials />
      <CTA />
      <Footer />
    </main>
  )
}
