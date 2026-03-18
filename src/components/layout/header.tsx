'use client'

// Header principal — sticky con sombra al hacer scroll
// Mobile/Tablet (<lg): menú drawer oscuro desde arriba con overlay
// Desktop (lg+): nav horizontal visible

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Rutas de navegación principal
const NAV_LINKS = [
  { href: '/nosotros',   label: 'Nosotros'       },
  { href: '/faq',        label: 'FAQ'            },
  { href: '/contacto',   label: 'Contacto'       },
] as const


export default function Header() {
  const [scrolled,  setScrolled]  = useState(false)
  const [menuOpen,  setMenuOpen]  = useState(false)
  const pathname = usePathname()
  const drawerRef = useRef<HTMLDivElement>(null)

  // Cerrar menú al cambiar de ruta
  useEffect(() => { setMenuOpen(false) }, [pathname])

  // Listener de scroll — passive:true
  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 12)
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  // Cerrar menú mobile al pasar a desktop
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const close = (e: MediaQueryListEvent) => { if (e.matches) setMenuOpen(false) }
    mq.addEventListener('change', close)
    return () => mq.removeEventListener('change', close)
  }, [])

  // Bloquear scroll del body cuando el menú está abierto
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  return (
    <>
      {/* ── Barra de header ── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 bg-white transition-shadow duration-300 ${
          scrolled
            ? 'shadow-[0_2px_24px_rgba(27,54,93,0.10)]'
            : 'shadow-none border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-[72px]">

            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-3 group flex-shrink-0"
              aria-label="Seguros CLC — inicio"
            >
              <img
                src="/logo.png"
                alt="Seguros CLC — Filial Clínica Las Condes"
                width={160}
                height={40}
                style={{ objectFit: 'contain', height: '36px', width: 'auto' }}
              />
            </Link>

            {/* Navegación desktop */}
            <nav className="hidden lg:flex items-center gap-7" aria-label="Navegación principal">
              {NAV_LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="text-sm font-medium text-[#1b365d] hover:text-[#345fb9] transition-colors duration-200 relative group"
                >
                  {label}
                  <span
                    className="absolute -bottom-0.5 left-0 h-[2px] w-0 group-hover:w-full transition-all duration-200 rounded-full"
                    style={{ backgroundColor: '#a6bf00' }}
                  />
                </Link>
              ))}
            </nav>

            {/* CTA desktop + hamburguesa mobile */}
            <div className="flex items-center gap-3">
              <Link
                href="/seguros"
                className="hidden lg:inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-full transition-colors"
                style={{ color: '#1b365d', border: '1.5px solid #e2e8f0' }}
              >
                Cotiza tu seguro
              </Link>
              <Link
                href="/login"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden lg:inline-flex items-center gap-1.5 text-sm font-bold px-5 py-2.5 rounded-full text-white transition-all hover:brightness-105 active:scale-[0.97]"
                style={{ backgroundColor: '#a6bf00' }}
              >
                Portal Cliente
              </Link>

              {/* Hamburguesa — solo mobile/tablet */}
              <button
                onClick={() => setMenuOpen(o => !o)}
                className="lg:hidden flex flex-col justify-center items-center w-10 h-10 rounded-xl transition-colors duration-200 hover:bg-[#f5f7fa]"
                aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
              >
                <span className={`block w-5 h-[2px] bg-[#1b365d] rounded-full transition-all duration-300 origin-center ${menuOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
                <span className={`block w-5 h-[2px] bg-[#1b365d] rounded-full my-[5px] transition-all duration-300 ${menuOpen ? 'opacity-0 scale-x-0' : ''}`} />
                <span className={`block w-5 h-[2px] bg-[#1b365d] rounded-full transition-all duration-300 origin-center ${menuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ── Overlay ── */}
      <div
        className={`lg:hidden fixed inset-0 z-40 bg-black/50 transition-opacity duration-250 ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      {/* ── Drawer desde arriba ── */}
      <div
        id="mobile-menu"
        ref={drawerRef}
        role="dialog"
        aria-label="Menú de navegación"
        aria-modal="true"
        className={`lg:hidden fixed left-0 right-0 z-50 overflow-hidden transition-all duration-[250ms] ease-in-out ${
          menuOpen ? 'max-h-[80vh] shadow-[0_8px_32px_rgba(0,0,0,0.35)]' : 'max-h-0'
        }`}
        style={{ top: 64 }}  /* h-16 = 64px */
      >
        <div style={{ backgroundColor: '#1b365d' }}>
          <nav className="flex flex-col" aria-label="Navegación mobile">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center px-6 text-[15px] font-medium transition-colors duration-150"
                style={{
                  height: 52,
                  color: 'rgba(255,255,255,0.88)',
                  borderBottom: '1px solid rgba(255,255,255,0.07)',
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                {label}
              </Link>
            ))}

            {/* WhatsApp */}
            <div className="flex justify-center py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <a
                href="https://wa.me/56982846642"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] font-medium"
                style={{ color: '#a6bf00' }}
              >
                💬 WhatsApp: +56 9 8284 6642
              </a>
            </div>

            {/* CTA al fondo del drawer */}
            <div className="px-6 py-5 flex flex-col gap-3">
              <Link
                href="/seguros"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center w-full py-3.5 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-105 active:scale-[0.98]"
                style={{ backgroundColor: '#a6bf00' }}
              >
                Cotiza tu seguro
                <svg className="ml-2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/login"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold transition-colors"
                style={{
                  border: '1.5px solid rgba(255,255,255,0.25)',
                  color: 'white',
                }}
                onClick={() => setMenuOpen(false)}
              >
                Portal Cliente →
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </>
  )
}
