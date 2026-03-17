// Trust Bar — Server Component
// Stats de marca (copy de marketing, no datos de DB)

// Constantes de configuración de UI — permitidas por arquitectura
const STATS = [
  {
    valor: '170.000+',
    etiqueta: 'Asegurados',
    icono: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
  },
  {
    valor: '31%',
    etiqueta: 'Participación de mercado',
    icono: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
  },
  {
    valor: 'Calificación A',
    etiqueta: 'Feller Rate',
    icono: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    valor: 'Desde 1995',
    etiqueta: 'Filial Clínica Las Condes',
    icono: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
] as const

export default function TrustBar() {
  return (
    <section
      className="py-8 border-b"
      style={{ borderColor: '#e8edf4' }}
      aria-label="Cifras clave"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x"
          style={{ ['--tw-divide-opacity' as string]: '1' }}
        >
          {STATS.map(({ valor, etiqueta, icono }) => (
            <li
              key={etiqueta}
              className="flex flex-col items-center text-center lg:px-8 gap-2"
            >
              <span
                className="flex items-center justify-center w-10 h-10 rounded-xl mb-1"
                style={{ backgroundColor: '#f5f7fa', color: '#345fb9' }}
              >
                {icono}
              </span>
              <span
                className="text-xl sm:text-2xl font-black tracking-tight"
                style={{ color: '#a6bf00' }}
              >
                {valor}
              </span>
              <span
                className="text-xs font-medium leading-tight"
                style={{ color: '#5a6e8a' }}
              >
                {etiqueta}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
