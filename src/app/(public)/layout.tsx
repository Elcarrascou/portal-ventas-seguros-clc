// Layout para rutas públicas — incluye Header y Footer
import Header from '@/components/layout/header'
import Footer from '@/components/layout/footer'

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
    </div>
  )
}
