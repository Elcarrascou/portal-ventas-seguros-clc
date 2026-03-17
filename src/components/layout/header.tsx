'use client'

// Header principal — sticky con sombra al hacer scroll, menú mobile animado
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

// Rutas de navegación principal — definidas fuera del componente (rendering-hoist-jsx)
const NAV_LINKS = [
  { href: '/seguros', label: 'Seguros' },
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/contacto', label: 'Contacto' },
  { href: '/portal', label: 'Portal Cliente' },
] as const

// Escudo SVG de la marca CLC — estático, hoistado fuera del componente
const LogoIcon = (
  <svg
    width="36"
    height="42"
    viewBox="0 0 36 42"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M18 1L2 8.5V21C2 30.8 9.4 39.8 18 42C26.6 39.8 34 30.8 34 21V8.5L18 1Z"
      fill="#1b365d"
    />
    <path
      d="M18 7.5L8 13V21C8 27.8 12.6 34 18 36C23.4 34 28 27.8 28 21V13L18 7.5Z"
      fill="#345fb9"
    />
    {/* Cruz médica: barra vertical */}
    <rect x="15.5" y="14.5" width="5" height="13" rx="1.5" fill="white" />
    {/* Cruz médica: barra horizontal en lima */}
    <rect x="11.5" y="18.5" width="13" height="5" rx="1.5" fill="#a6bf00" />
  </svg>
)

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // Listener de scroll con passive:true (client-passive-event-listeners)
  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 12)
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  // Cierra menú mobile al redimensionar a desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false)
    }
    window.addEventListener('resize', handleResize, { passive: true })
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 bg-white transition-shadow duration-300 ${
        scrolled
          ? 'shadow-[0_2px_24px_rgba(27,54,93,0.10)]'
          : 'shadow-none border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-[72px]">

          {/* ── Logo ── */}
          <Link
            href="/"
            className="flex items-center gap-3 group flex-shrink-0"
            aria-label="Seguros CLC — inicio"
          >
            <div className="transition-transform duration-200 group-hover:scale-[1.03]">
              {LogoIcon}
            </div>
            <div className="flex flex-col leading-tight">
              <span
                className="font-black text-[13px] tracking-[0.18em] uppercase"
                style={{ color: '#1b365d' }}
              >
                SEGUROS CLC
              </span>
              <span
                className="font-semibold text-[9px] tracking-[0.14em] uppercase"
                style={{ color: '#a6bf00' }}
              >
                FILIAL CLÍNICA LAS CONDES
              </span>
            </div>
          </Link>

          {/* ── Navegación desktop ── */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Navegación principal">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-sm font-medium text-[#1b365d] hover:text-[#345fb9] transition-colors duration-200 relative group"
              >
                {label}
                {/* Línea lima animada bajo el link */}
                <span
                  className="absolute -bottom-0.5 left-0 h-[2px] w-0 group-hover:w-full transition-all duration-200 rounded-full"
                  style={{ backgroundColor: '#a6bf00' }}
                />
              </Link>
            ))}
          </nav>

          {/* ── CTA + hamburguesa ── */}
          <div className="flex items-center gap-3">
            <Link
              href="/cotizar"
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-200 hover:brightness-105 hover:shadow-[0_4px_16px_rgba(166,191,0,0.35)] active:scale-[0.97]"
              style={{ backgroundColor: '#a6bf00' }}
            >
              Cotiza tu seguro
            </Link>

            {/* Botón hamburguesa — solo mobile */}
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="md:hidden flex flex-col justify-center items-center w-10 h-10 rounded-xl transition-colors duration-200 hover:bg-[#f5f7fa]"
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <span
                className={`block w-5 h-[2px] bg-[#1b365d] rounded-full transition-all duration-300 origin-center ${
                  menuOpen ? 'rotate-45 translate-y-[7px]' : ''
                }`}
              />
              <span
                className={`block w-5 h-[2px] bg-[#1b365d] rounded-full my-[5px] transition-all duration-300 ${
                  menuOpen ? 'opacity-0 scale-x-0' : ''
                }`}
              />
              <span
                className={`block w-5 h-[2px] bg-[#1b365d] rounded-full transition-all duration-300 origin-center ${
                  menuOpen ? '-rotate-45 -translate-y-[7px]' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* ── Menú mobile desplegable ── */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-label="Menú de navegación"
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out bg-white ${
          menuOpen
            ? 'max-h-[400px] border-t border-[#e8edf4]'
            : 'max-h-0 border-t border-transparent'
        }`}
      >
        <nav className="px-4 py-4 flex flex-col gap-1" aria-label="Navegación mobile">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="px-4 py-3 rounded-xl text-sm font-medium text-[#1b365d] hover:bg-[#f5f7fa] hover:text-[#345fb9] transition-colors duration-150"
            >
              {label}
            </Link>
          ))}
          <Link
            href="/cotizar"
            onClick={() => setMenuOpen(false)}
            className="mt-3 flex items-center justify-center px-5 py-3 rounded-full text-sm font-semibold text-white transition-all duration-200 active:scale-[0.97]"
            style={{ backgroundColor: '#a6bf00' }}
          >
            Cotiza tu seguro
          </Link>
        </nav>
      </div>
    </header>
  )
}
