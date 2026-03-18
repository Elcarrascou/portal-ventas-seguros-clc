// Hero Section — Server Component, sin datos de DB (solo copy de marca)
import Link from 'next/link'

// Ilustración SVG — placeholder decorativo de protección médica
const HeroIllustration = (
  <svg
    viewBox="0 0 480 480"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="w-full h-full max-w-md mx-auto"
  >
    {/* Círculo exterior decorativo */}
    <circle cx="240" cy="240" r="220" fill="rgba(255,255,255,0.04)" />
    <circle cx="240" cy="240" r="180" fill="rgba(255,255,255,0.06)" />
    <circle cx="240" cy="240" r="140" fill="rgba(255,255,255,0.06)" />

    {/* Escudo principal */}
    <path
      d="M240 60L100 120V230C100 320 165 400 240 425C315 400 380 320 380 230V120L240 60Z"
      fill="rgba(255,255,255,0.10)"
      stroke="rgba(255,255,255,0.25)"
      strokeWidth="1.5"
    />
    <path
      d="M240 95L130 145V230C130 305 185 372 240 393C295 372 350 305 350 230V145L240 95Z"
      fill="rgba(52,95,185,0.45)"
      stroke="rgba(74,117,179,0.4)"
      strokeWidth="1"
    />

    {/* Cruz médica — barra vertical */}
    <rect x="218" y="175" width="44" height="110" rx="10" fill="white" opacity="0.95" />
    {/* Cruz médica — barra horizontal en verde lima */}
    <rect x="178" y="215" width="124" height="44" rx="10" fill="#a6bf00" opacity="0.95" />

    {/* Pulso cardíaco debajo del escudo */}
    <polyline
      points="110,355 145,355 160,320 175,390 195,340 210,370 230,355 370,355"
      stroke="#a6bf00"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.7"
      fill="none"
    />

    {/* Puntos decorativos */}
    <circle cx="90" cy="140" r="4" fill="rgba(166,191,0,0.5)" />
    <circle cx="390" cy="300" r="4" fill="rgba(166,191,0,0.5)" />
    <circle cx="80" cy="280" r="3" fill="rgba(255,255,255,0.3)" />
    <circle cx="400" cy="180" r="3" fill="rgba(255,255,255,0.3)" />
    <circle cx="155" cy="410" r="3" fill="rgba(255,255,255,0.2)" />
    <circle cx="325" cy="420" r="3" fill="rgba(255,255,255,0.2)" />
  </svg>
)

export default function HeroSection() {
  return (
    <section
      className="relative overflow-hidden py-16 md:py-20 lg:py-28"
      style={{
        background: 'linear-gradient(135deg, #1b365d 0%, #243f74 40%, #345fb9 100%)',
      }}
      aria-label="Sección principal"
    >
      {/* Textura de fondo sutil */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '40px 40px',
        }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

          {/* Columna izquierda: copy */}
          <div className="text-center lg:text-left">
            {/* Badge superior */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'rgba(166,191,0,0.15)',
                border: '1px solid rgba(166,191,0,0.35)',
                color: '#a6bf00',
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: '#a6bf00' }}
                aria-hidden="true"
              />
              Filial Clínica Las Condes
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-[1.15] text-white mb-5">
              Protege lo que más importa con el respaldo de{' '}
              <span style={{ color: '#a6bf00' }}>Clínica Las Condes</span>
            </h1>

            {/* Subtítulo */}
            <p
              className="text-base sm:text-lg leading-relaxed mb-8 max-w-xl mx-auto lg:mx-0"
              style={{ color: 'rgba(255,255,255,0.78)' }}
            >
              Seguros de salud individuales diseñados para ti, con acceso
              preferente a la mejor clínica de Chile.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Link
                href="/seguros"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold text-white transition-all duration-200 hover:brightness-105 hover:shadow-[0_6px_24px_rgba(166,191,0,0.40)] active:scale-[0.97]"
                style={{ backgroundColor: '#a6bf00' }}
              >
                Cotiza tu seguro
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="#productos"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10 active:scale-[0.97]"
                style={{ border: '1.5px solid rgba(255,255,255,0.45)' }}
              >
                Conoce nuestros seguros
              </Link>
            </div>

            {/* Social proof mini */}
            <p
              className="mt-6 text-xs"
              style={{ color: 'rgba(255,255,255,0.45)' }}
            >
              Cotiza en menos de 5 minutos · Sin papeleos · 100% online
            </p>

            {/* Escape a WhatsApp */}
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '10px' }}>
              ¿Prefieres hablar con alguien?{' '}
              <a
                href="https://wa.me/56982846642"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#a6bf00', textDecoration: 'underline' }}
              >
                Escríbenos por WhatsApp
              </a>
            </p>
          </div>

          {/* Columna derecha: ilustración */}
          <div className="hidden lg:flex items-center justify-center h-[420px]">
            {HeroIllustration}
          </div>
        </div>
      </div>
    </section>
  )
}
