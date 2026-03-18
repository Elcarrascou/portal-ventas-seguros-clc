// Gestión de planes de seguros
// URL: /admin/planes

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import PlanesAcordeon from '@/components/admin/planes-acordeon'
import type { GrupoProducto, PlanRow } from '@/components/admin/planes-acordeon'

export const metadata: Metadata = { title: 'Planes — Admin CLC' }

export default async function PlanesPage({
  searchParams,
}: {
  searchParams: Promise<{ producto?: string }>
}) {
  const { producto: productoFiltro } = await searchParams
  const supabase = await createClient()

  // Consulta con join al producto
  let query = supabase
    .from('planes')
    .select('id, nombre, precio_uf, activo, orden, producto_id, producto:productos(id, nombre)')
    .order('producto_id', { ascending: true })
    .order('orden', { ascending: true })

  if (productoFiltro) {
    query = query.eq('producto_id', productoFiltro)
  }

  const { data } = await query

  type PlanJoin = PlanRow & {
    producto_id: string
    producto: { id: string; nombre: string } | null
  }
  const lista = (data ?? []) as unknown as PlanJoin[]

  // Agrupar por producto
  const gruposMap = new Map<string, GrupoProducto>()
  for (const plan of lista) {
    const pid   = plan.producto_id
    const pnombre = plan.producto?.nombre ?? '(sin producto)'
    if (!gruposMap.has(pid)) {
      gruposMap.set(pid, { productoId: pid, productoNombre: pnombre, planes: [] })
    }
    gruposMap.get(pid)!.planes.push({
      id:        plan.id,
      nombre:    plan.nombre,
      precio_uf: plan.precio_uf,
      activo:    plan.activo,
      orden:     plan.orden,
    })
  }
  const grupos = Array.from(gruposMap.values())

  return (
    <div className="max-w-4xl">
      {/* Encabezado */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Planes</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {lista.length} {lista.length === 1 ? 'plan' : 'planes'}
            {productoFiltro && ' · filtrado por producto'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {productoFiltro && (
            <Link
              href="/admin/planes"
              className="text-xs font-medium px-3 py-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
            >
              Ver todos
            </Link>
          )}
          <Link
            href="/admin/planes/nuevo"
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-xl text-white hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#a6bf00' }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nuevo Plan
          </Link>
        </div>
      </div>

      {/* Acordeón por producto */}
      {grupos.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <p className="text-gray-400 text-sm">No hay planes registrados.</p>
        </div>
      ) : (
        <PlanesAcordeon grupos={grupos} />
      )}
    </div>
  )
}
