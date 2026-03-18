// Página de catálogo de seguros — Server Component
// Reutiliza ProductosSection para mostrar el grid de productos activos
import type { Metadata } from 'next'
import Link from 'next/link'
import ProductosSection from '@/components/seguros/productos-section'

export const metadata: Metadata = {
  title: 'Seguros de Salud | Seguros CLC',
  description: 'Conoce todos los seguros de salud y vida que Seguros CLC tiene para ti. Cotiza online en minutos.',
}

export default function SegurosPage() {
  return (
    <div className="min-h-[60vh]">

      {/* Breadcrumb */}
      <div style={{ backgroundColor: '#f5f7fa', borderBottom: '1px solid #e8edf4' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav aria-label="Navegación de migas de pan">
            <ol className="flex items-center gap-2 text-xs" style={{ color: '#9aaabf' }}>
              <li>
                <Link href="/" className="hover:underline" style={{ color: '#345fb9' }}>
                  Inicio
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" style={{ color: '#1b365d', fontWeight: 600 }}>
                Seguros
              </li>
            </ol>
          </nav>
        </div>
      </div>

      {/* Grid de productos desde Supabase */}
      <ProductosSection />
    </div>
  )
}
