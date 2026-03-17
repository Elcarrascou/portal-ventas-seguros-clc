// Footer principal — Server Component (sin interactividad, sin 'use client')
import Link from 'next/link'

// Columnas estáticas hoistadas fuera del componente (rendering-hoist-jsx)
const SEGUROS_LINKS = [
  { href: '/seguros/vive-clc-fonasa',  label: 'Seguro Vive CLC Fonasa' },
  { href: '/seguros/vive-clc-isapre',  label: 'Seguro Vive CLC Isapre' },
  { href: '/seguros/oncologico',        label: 'Seguro Oncológico' },
  { href: '/seguros/cardiologico',      label: 'Seguro Cardiológico' },
  { href: '/seguros/escolar',           label: 'Seguro Escolar' },
  { href: '/seguros/recien-nacido',     label: 'Seguro Recién Nacido' },
] as const

const AYUDA_LINKS = [
  { href: '/contacto',  label: 'Contacto' },
  { href: '/faq',       label: 'Preguntas frecuentes' },
  { href: '/portal',    label: 'Portal Cliente' },
  { href: '/reembolsos', label: 'Reembolsos' },
] as const

const LEGAL_LINKS = [
  { href: '/terminos',   label: 'Términos y condiciones' },
  { href: '/cmf',        label: 'Información CMF' },
  { href: '/privacidad', label: 'Política de privacidad' },
] as const

// SVG del escudo — estático, fuera del componente
const FooterLogo = (
  <svg
    width="32"
    height="37"
    viewBox="0 0 36 42"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M18 1L2 8.5V21C2 30.8 9.4 39.8 18 42C26.6 39.8 34 30.8 34 21V8.5L18 1Z"
      fill="rgba(255,255,255,0.15)"
    />
    <path
      d="M18 7.5L8 13V21C8 27.8 12.6 34 18 36C23.4 34 28 27.8 28 21V13L18 7.5Z"
      fill="rgba(52,95,185,0.5)"
    />
    <rect x="15.5" y="14.5" width="5" height="13" rx="1.5" fill="white" />
    <rect x="11.5" y="18.5" width="13" height="5" rx="1.5" fill="#a6bf00" />
  </svg>
)

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer style={{ backgroundColor: '#1b365d' }} aria-label="Pie de página">

      {/* ── Separador decorativo ── */}
      <div
        className="h-1 w-full"
        style={{ background: 'linear-gradient(90deg, #345fb9 0%, #a6bf00 50%, #345fb9 100%)' }}
        aria-hidden="true"
      />

      {/* ── Cuerpo principal del footer ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

          {/* ── Columna 1: Marca ── */}
          <div className="lg:col-span-1">
            {/* Logo */}
            <Link href="/" className="inline-flex items-center gap-3 mb-5 group" aria-label="Seguros CLC — inicio">
              <div className="transition-transform duration-200 group-hover:scale-[1.04]">
                {FooterLogo}
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-black text-[12px] tracking-[0.18em] uppercase text-white">
                  SEGUROS CLC
                </span>
                <span
                  className="font-semibold text-[8px] tracking-[0.14em] uppercase"
                  style={{ color: '#a6bf00' }}
                >
                  FILIAL CLÍNICA LAS CONDES
                </span>
              </div>
            </Link>

            {/* Tagline */}
            <p className="text-sm leading-relaxed mb-6" style={{ color: '#9aaabf' }}>
              Respaldado por la excelencia médica de{' '}
              <span className="text-white font-medium">Clínica Las Condes</span>,
              el mejor centro de salud de Chile.
            </p>

            {/* Datos de contacto */}
            <ul className="flex flex-col gap-2.5" aria-label="Información de contacto">
              <li>
                <a
                  href="tel:+56226107000"
                  className="flex items-center gap-2.5 text-sm transition-colors duration-200 hover:text-white"
                  style={{ color: '#9aaabf' }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.63A2 2 0 012 .18h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.29-1.29a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
                  </svg>
                  22 610 7000
                </a>
              </li>
              <li>
                <a
                  href="mailto:seguros@clc.cl"
                  className="flex items-center gap-2.5 text-sm transition-colors duration-200 hover:text-white"
                  style={{ color: '#9aaabf' }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  seguros@clc.cl
                </a>
              </li>
              <li>
                <address
                  className="flex items-start gap-2.5 text-sm not-italic"
                  style={{ color: '#9aaabf' }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  Lo Fontecilla 441, Las Condes, Santiago
                </address>
              </li>
            </ul>
          </div>

          {/* ── Columna 2: Seguros ── */}
          <div>
            <h3
              className="text-xs font-bold uppercase tracking-[0.16em] mb-5"
              style={{ color: '#a6bf00' }}
            >
              Nuestros Seguros
            </h3>
            <ul className="flex flex-col gap-2.5">
              {SEGUROS_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm transition-colors duration-200 hover:text-white"
                    style={{ color: '#9aaabf' }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Columna 3: Ayuda ── */}
          <div>
            <h3
              className="text-xs font-bold uppercase tracking-[0.16em] mb-5"
              style={{ color: '#a6bf00' }}
            >
              Ayuda
            </h3>
            <ul className="flex flex-col gap-2.5">
              {AYUDA_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm transition-colors duration-200 hover:text-white"
                    style={{ color: '#9aaabf' }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Columna 4: Legal ── */}
          <div>
            <h3
              className="text-xs font-bold uppercase tracking-[0.16em] mb-5"
              style={{ color: '#a6bf00' }}
            >
              Información Legal
            </h3>
            <ul className="flex flex-col gap-2.5 mb-8">
              {LEGAL_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm transition-colors duration-200 hover:text-white"
                    style={{ color: '#9aaabf' }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Badge CMF */}
            <div
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg"
              style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a6bf00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              <span className="text-xs font-medium" style={{ color: '#9aaabf' }}>
                Supervisado por la CMF
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Copyright y aviso regulatorio ── */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <p className="text-xs" style={{ color: '#5a6e8a' }}>
              © {currentYear} Seguros CLC S.A. Todos los derechos reservados.
              RUT: 76.XXX.XXX-X
            </p>
            <p className="text-xs leading-relaxed max-w-xl" style={{ color: '#5a6e8a' }}>
              Seguros CLC S.A. es una compañía de seguros fiscalizada por la Comisión para el
              Mercado Financiero (CMF). Los seguros ofrecidos en este portal son de carácter
              individual y están sujetos a las condiciones generales del respectivo contrato.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
