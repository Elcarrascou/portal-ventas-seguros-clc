// ProductosSection — async Server Component
// Obtiene productos desde Supabase y renderiza cards
import { createClient } from '@/lib/supabase/server'
import type { Producto } from '@/types/seguros'
import ProductoCard from './producto-card'

export default async function ProductosSection() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .eq('activo', true)
    .order('created_at', { ascending: true })

  const productos = (data as Producto[] | null) ?? []

  return (
    <section
      id="productos"
      className="py-16 md:py-20 lg:py-24"
      style={{ backgroundColor: '#ffffff' }}
      aria-labelledby="productos-titulo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado de sección */}
        <div className="text-center mb-12">
          <h2
            id="productos-titulo"
            className="text-2xl sm:text-3xl lg:text-4xl font-black mb-3"
            style={{ color: '#1b365d' }}
          >
            Nuestros Seguros
          </h2>
          <p
            className="text-base sm:text-lg max-w-xl mx-auto"
            style={{ color: '#5a6e8a' }}
          >
            Elige la protección que se adapta a tu vida
          </p>
          {/* Línea decorativa */}
          <div
            className="w-12 h-1 rounded-full mx-auto mt-5"
            style={{ backgroundColor: '#a6bf00' }}
            aria-hidden="true"
          />
        </div>

        {/* Estado de error */}
        {error && (
          <p className="text-center text-sm py-8" style={{ color: '#9aaabf' }}>
            No pudimos cargar los productos. Intenta nuevamente más tarde.
          </p>
        )}

        {/* Sin productos */}
        {!error && productos.length === 0 && (
          <div className="text-center py-16">
            <div
              className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
              style={{ backgroundColor: '#f5f7fa' }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9aaabf" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <p className="font-semibold mb-1" style={{ color: '#1b365d' }}>Próximamente</p>
            <p className="text-sm" style={{ color: '#9aaabf' }}>
              Estamos preparando nuestros productos para ti.
            </p>
          </div>
        )}

        {/* Grid de productos */}
        {productos.length > 0 && (
          <ul
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            role="list"
            aria-label="Listado de seguros disponibles"
          >
            {productos.map((producto) => (
              <li key={producto.id}>
                <ProductoCard producto={producto} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
