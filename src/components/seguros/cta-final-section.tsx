// CtaFinalSection — Server Component
// CTA de cierre con fondo marino
import Link from 'next/link'

export default function CtaFinalSection() {
  return (
    <section
      className="py-16 md:py-20 lg:py-24 relative overflow-hidden"
      style={{ backgroundColor: '#1b365d' }}
      aria-label="Llamada a la acción"
    >
      {/* Patrón de puntos decorativo */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
        aria-hidden="true"
      />

      {/* Círculo decorativo izquierda */}
      <div
        className="absolute -left-24 -bottom-24 w-64 h-64 rounded-full opacity-10"
        style={{ backgroundColor: '#345fb9' }}
        aria-hidden="true"
      />
      {/* Círculo decorativo derecha */}
      <div
        className="absolute -right-16 -top-16 w-48 h-48 rounded-full opacity-10"
        style={{ backgroundColor: '#a6bf00' }}
        aria-hidden="true"
      />

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Ícono decorativo */}
        <div
          className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-6"
          style={{ backgroundColor: 'rgba(166,191,0,0.15)', color: '#a6bf00' }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
          </svg>
        </div>

        {/* Headline */}
        <h2
          className="text-2xl sm:text-3xl lg:text-4xl font-black text-white mb-4"
        >
          ¿Listo para proteger a tu familia?
        </h2>

        {/* Subtítulo */}
        <p
          className="text-base sm:text-lg mb-8 max-w-xl mx-auto"
          style={{ color: 'rgba(255,255,255,0.70)' }}
        >
          Cotiza en menos de 5 minutos, sin papeleos, con el respaldo de
          la mejor clínica de Chile.
        </p>

        {/* CTA */}
        <Link
          href="/cotizar"
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-base font-bold text-white transition-all duration-200 hover:brightness-105 hover:shadow-[0_8px_30px_rgba(166,191,0,0.40)] active:scale-[0.97]"
          style={{ backgroundColor: '#a6bf00' }}
        >
          Cotiza ahora
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </Link>

        {/* Garantía rápida */}
        <p
          className="mt-5 text-xs"
          style={{ color: 'rgba(255,255,255,0.40)' }}
        >
          Sin costo · Sin compromiso · Válido para FONASA e Isapre
        </p>
      </div>
    </section>
  )
}
