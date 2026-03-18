// 404 — Página no encontrada
// Next.js la muestra automáticamente cuando no existe una ruta
import Link from 'next/link'
import Header from '@/components/layout/header'
import Footer from '@/components/layout/footer'

// SVG escudo CLC — marca de agua sutil de fondo
const ShieldWatermark = (
  <svg
    viewBox="0 0 200 230"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="absolute inset-0 w-full h-full max-w-xs mx-auto"
    style={{ opacity: 0.05 }}
  >
    <path d="M100 5L10 48V115C10 165 52 208 100 225C148 208 190 165 190 115V48L100 5Z" fill="#1b365d" />
    <path d="M100 32L38 66V115C38 155 66 188 100 201C134 188 162 155 162 115V66L100 32Z" fill="#345fb9" />
    <rect x="87" y="78" width="26" height="74" rx="10" fill="white" />
    <rect x="62" y="103" width="76" height="26" rx="10" fill="#a6bf00" />
  </svg>
)

export default function NotFound() {
  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: '#f8f9fb' }}>
      <Header />

      {/* pt compensa el header sticky (h-16 = 64px, md:h-[72px]) */}
      <main className="flex-1 flex items-center justify-center pt-16 md:pt-[72px] px-4 py-16">
        <div className="text-center max-w-lg w-full">

          {/* Número 404 con marca de agua del escudo */}
          <div className="relative inline-flex items-center justify-center mb-6">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
              {ShieldWatermark}
            </div>
            <span
              className="relative font-black leading-none select-none"
              style={{ fontSize: 'clamp(72px, 18vw, 120px)', color: '#1b365d' }}
              aria-label="Error 404"
            >
              404
            </span>
          </div>

          {/* Textos */}
          <h1 className="text-2xl font-black mb-3" style={{ color: '#1b365d' }}>
            Página no encontrada
          </h1>
          <p className="text-sm leading-relaxed mb-8" style={{ color: '#5a6e8a' }}>
            Lo sentimos, la página que buscas no existe o fue movida.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {/* Primario */}
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-105 active:scale-[0.97]"
              style={{ backgroundColor: '#a6bf00' }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Ir al inicio
            </Link>

            {/* Outline */}
            <Link
              href="/seguros"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all duration-150 hover:bg-[#1b365d] hover:text-white active:scale-[0.97]"
              style={{ border: '1.5px solid #1b365d', color: '#1b365d' }}
            >
              Ver nuestros seguros
            </Link>
          </div>

          {/* Link simple */}
          <div className="mt-5">
            <Link
              href="/contacto"
              className="text-sm font-medium hover:underline"
              style={{ color: '#345fb9' }}
            >
              Contactarnos
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
