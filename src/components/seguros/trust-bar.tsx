// Trust Bar — async Server Component
// Stats de marca obtenidos desde parametros_producto (clave trust_bar_*)
// Anclados al producto ancla global (Seguro Vive CLC Fonasa) por restricción NOT NULL en producto_id

import { createClient } from '@/lib/supabase/server'

// Iconos estáticos por clave — configuración de UI, permitida por arquitectura
const ICONOS: Record<string, React.ReactNode> = {
  trust_bar_asegurados: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
    </svg>
  ),
  trust_bar_participacion: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  trust_bar_calificacion: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  trust_bar_fundacion: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
}

// UUID del producto ancla para parámetros globales (NOT NULL constraint en parametros_producto)
// Ver: src/components/seguros/trust-bar.tsx — pendiente ajuste de schema para permitir NULL
const ANCHOR_PRODUCT_ID = '9e988782-1f70-40ae-9128-cda88dd44ff7'

export default async function TrustBar() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('parametros_producto')
    .select('clave, valor, descripcion')
    .eq('producto_id', ANCHOR_PRODUCT_ID)
    .like('clave', 'trust_bar_%')
    .order('clave')

  const stats = data ?? []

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
          {stats.map(({ clave, valor, descripcion }) => (
            <li
              key={clave}
              className="flex flex-col items-center text-center lg:px-8 gap-2"
            >
              <span
                className="flex items-center justify-center w-10 h-10 rounded-xl mb-1"
                style={{ backgroundColor: '#f5f7fa', color: '#345fb9' }}
              >
                {ICONOS[clave] ?? null}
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
                {descripcion}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
