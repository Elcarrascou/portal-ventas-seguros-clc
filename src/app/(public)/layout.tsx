// Layout para rutas públicas — incluye Header, Footer y botón flotante de WhatsApp
import Header from '@/components/layout/header'
import Footer from '@/components/layout/footer'
import WhatsappButton from '@/components/ui/whatsapp-button'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      {/* pt-16 md:pt-[72px] compensa el header sticky */}
      <main className="flex-1 pt-16 md:pt-[72px]">
        {children}
      </main>
      <Footer />
      {/* Botón flotante WhatsApp — solo mobile, sobre el safe area */}
      <WhatsappButton variante="flotante" />
    </div>
  )
}
