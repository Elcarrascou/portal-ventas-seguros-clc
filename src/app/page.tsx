// Home Page — async Server Component
// Incluye Header/Footer porque está en el root (no hereda de (public)/layout.tsx)
import type { Metadata } from 'next'
import Header from '@/components/layout/header'
import Footer from '@/components/layout/footer'
import HeroSection from '@/components/seguros/hero-section'
import TrustBar from '@/components/seguros/trust-bar'
import ProductosSection from '@/components/seguros/productos-section'
import DiferencialSection from '@/components/seguros/diferencial-section'
import CtaFinalSection from '@/components/seguros/cta-final-section'

export const metadata: Metadata = {
  title: 'Seguros CLC | Seguros de Salud y Vida en Clínica Las Condes',
  description: 'Cotiza y contrata online seguros catastróficos, oncológicos y cardiológicos con atención preferente en Clínica Las Condes. Para afiliados FONASA e Isapre.',
}

export default async function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 pt-16 md:pt-[72px]">
        <HeroSection />
        <TrustBar />
        <ProductosSection />
        <DiferencialSection />
        <CtaFinalSection />
      </main>
      <Footer />
    </div>
  )
}
