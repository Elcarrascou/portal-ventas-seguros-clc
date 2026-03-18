// Contratar seguros adicionales desde el portal
// URL: /portal/contratar

import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Contratar Seguros Adicionales — Seguros CLC' }

type Producto = {
  id: string
  nombre: string
  slug: string
  descripcion: string | null
  sistema_salud: string | null
  activo: boolean
}

export default async function ContratarPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Obtener todos los productos activos
  const { data: todosProductos } = await supabase
    .from('productos')
    .select('id, nombre, slug, descripcion, sistema_salud, activo')
    .eq('activo', true)
    .order('nombre')

  // Obtener IDs de productos ya contratados por el usuario (contratos vigentes)
  const { data: contratosActivos } = await supabase
    .from('contratos')
    .select('cotizacion:cotizaciones(producto_id)')
    .eq('user_id', user.id)
    .eq('estado', 'vigente')

  type ContratoActivo = { cotizacion: { producto_id: string } | null }

  const productosContratados = new Set(
    ((contratosActivos ?? []) as unknown as ContratoActivo[])
      .map((c) => c.cotizacion?.producto_id)
      .filter(Boolean)
  )

  const productos = (todosProductos ?? []) as Producto[]
  const disponibles = productos.filter((p) => !productosContratados.has(p.id))
  const yaContratados = productos.filter((p) => productosContratados.has(p.id))

  // Íconos por tipo de seguro (basado en palabras clave del nombre)
  function iconoProducto(nombre: string) {
    const n = nombre.toLowerCase()
    if (n.includes('oncol'))     return '🎗️'
    if (n.includes('cardio'))    return '❤️'
    if (n.includes('escolar'))   return '🎒'
    if (n.includes('nacido'))    return '👶'
    if (n.includes('vive'))      return '🛡️'
    return '📋'
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      {/* Encabezado */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>
          Contratar Seguros Adicionales
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Amplía tu cobertura con los seguros de Clínica Las Condes.
        </p>
      </div>

      {/* Disponibles para contratar */}
      {disponibles.length > 0 ? (
        <section className="mb-10">
          <h2 className="text-base font-bold mb-4" style={{ color: '#1b365d' }}>
            Disponibles para ti
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {disponibles.map((producto) => (
              <div
                key={producto.id}
                className="bg-white rounded-2xl p-5 border shadow-sm flex flex-col"
                style={{ borderColor: '#e8edf4' }}
              >
                <div className="flex items-start gap-3 mb-3">
                  <span className="text-2xl" role="img" aria-label={producto.nombre}>
                    {iconoProducto(producto.nombre)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm" style={{ color: '#1b365d' }}>
                      {producto.nombre}
                    </h3>
                    {producto.sistema_salud && (
                      <span
                        className="inline-block mt-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: producto.sistema_salud === 'fonasa' ? '#eff6ff' : '#f0fdf4',
                          color:           producto.sistema_salud === 'fonasa' ? '#1d4ed8' : '#15803d',
                        }}
                      >
                        {producto.sistema_salud.charAt(0).toUpperCase() + producto.sistema_salud.slice(1)}
                      </span>
                    )}
                  </div>
                </div>

                {producto.descripcion && (
                  <p className="text-xs text-gray-500 mb-4 leading-relaxed flex-1">
                    {producto.descripcion}
                  </p>
                )}

                <Link
                  href={`/cotizar/${producto.slug}?origen=portal`}
                  className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:brightness-105"
                  style={{ backgroundColor: '#a6bf00' }}
                >
                  Cotizar ahora
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 shadow-sm mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#dcfce7' }}
          >
            <svg className="w-7 h-7" style={{ color: '#15803d' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="font-bold text-lg" style={{ color: '#1b365d' }}>¡Tienes toda la cobertura disponible!</p>
          <p className="text-sm text-gray-400 mt-1">Ya tienes contratados todos los seguros disponibles.</p>
        </div>
      )}

      {/* Ya contratados */}
      {yaContratados.length > 0 && (
        <section>
          <h2 className="text-sm font-bold mb-3" style={{ color: '#9aaabf' }}>
            Ya contratados
          </h2>
          <div className="space-y-2">
            {yaContratados.map((producto) => (
              <div
                key={producto.id}
                className="flex items-center gap-3 px-4 py-3 rounded-xl"
                style={{ backgroundColor: '#f8fafc', border: '1px solid #e8edf4' }}
              >
                <span className="text-xl" role="img" aria-label={producto.nombre}>
                  {iconoProducto(producto.nombre)}
                </span>
                <p className="text-sm font-medium flex-1" style={{ color: '#1b365d' }}>
                  {producto.nombre}
                </p>
                <span
                  className="text-xs font-bold px-2.5 py-1 rounded-full"
                  style={{ backgroundColor: '#dcfce7', color: '#15803d' }}
                >
                  Vigente
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Nota CLC */}
      <div
        className="mt-8 rounded-xl p-4 flex gap-3"
        style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe' }}
      >
        <svg className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-xs leading-relaxed" style={{ color: '#1e40af' }}>
          Todos nuestros seguros incluyen atención preferente en <strong>Clínica Las Condes</strong>.
          Para consultas sobre coberturas específicas, comuníquese con nuestros ejecutivos al 22 610 7000.
        </p>
      </div>
    </div>
  )
}
