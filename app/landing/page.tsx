"use client"
import Header from "@/components/landing/header"
import Hero from "@/components/landing/hero"
import Features from "@/components/landing/features"
import DashboardPreview from "@/components/landing/dashboard-preview"
import Testimonials from "@/components/landing/testimonials"
import CTA from "@/components/landing/cta"
import Footer from "@/components/landing/footer"

export default function LandingPage() {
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