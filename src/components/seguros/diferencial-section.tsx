// DiferencialSection — Server Component
// Copy de diferenciación de marca (no son datos de DB)

// Pilares de valor de la marca — copy de marketing, constantes permitidas
const PILARES = [
  {
    titulo: 'Prestador Exclusivo',
    descripcion:
      'Atención preferente en Clínica Las Condes, el centro médico más destacado de Chile, con tecnología de última generación.',
    icono: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    ),
  },
  {
    titulo: 'Cobertura Catastrófica',
    descripcion:
      'Hasta 20.000 UF de cobertura anual para eventos de alto costo. Sin límite de días de hospitalización en CLC.',
    icono: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
  },
  {
    titulo: 'Contratación 100% Online',
    descripcion:
      'Cotiza, compara planes y contrata tu seguro en menos de 5 minutos desde cualquier dispositivo, sin papeleos.',
    icono: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
        <line x1="12" y1="18" x2="12.01" y2="18" />
      </svg>
    ),
  },
] as const

export default function DiferencialSection() {
  return (
    <section
      className="py-16 md:py-20 lg:py-24"
      style={{ backgroundColor: '#f8fafc' }}
      aria-labelledby="diferencial-titulo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="text-center mb-12">
          <h2
            id="diferencial-titulo"
            className="text-2xl sm:text-3xl lg:text-4xl font-black mb-3"
            style={{ color: '#1b365d' }}
          >
            ¿Por qué elegir Seguros CLC?
          </h2>
          <div
            className="w-12 h-1 rounded-full mx-auto mt-5"
            style={{ backgroundColor: '#a6bf00' }}
            aria-hidden="true"
          />
        </div>

        {/* Pilares */}
        <ul
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          role="list"
        >
          {PILARES.map(({ titulo, descripcion, icono }) => (
            <li
              key={titulo}
              className="flex flex-col items-center md:items-start text-center md:text-left"
            >
              {/* Ícono */}
              <div
                className="flex items-center justify-center w-14 h-14 rounded-2xl mb-5 flex-shrink-0"
                style={{ backgroundColor: 'rgba(52,95,185,0.09)', color: '#345fb9' }}
              >
                {icono}
              </div>

              {/* Texto */}
              <h3
                className="text-lg font-bold mb-2"
                style={{ color: '#1b365d' }}
              >
                {titulo}
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: '#5a6e8a' }}
              >
                {descripcion}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
