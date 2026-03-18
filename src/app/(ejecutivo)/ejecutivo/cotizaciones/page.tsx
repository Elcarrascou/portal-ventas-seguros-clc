// Cotizaciones del ejecutivo
// URL: /ejecutivo/cotizaciones

import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Mis Cotizaciones — Ejecutivo CLC' }

const ESTADO_BADGE: Record<string, { label: string; cls: string }> = {
  pendiente:  { label: 'Pendiente',  cls: 'bg-amber-100 text-amber-700' },
  contratado: { label: 'Contratado', cls: 'bg-green-100 text-green-700' },
  abandonado: { label: 'Abandonado', cls: 'bg-gray-100 text-gray-500'   },
}

function formatFecha(d: string) {
  return new Date(d).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })
}

interface Props {
  searchParams: Promise<{ estado?: string; producto?: string; desde?: string }>
}

export default async function CotizacionesEjecutivoPage({ searchParams }: Props) {
  const { estado: filtroEstado, producto: filtroProducto, desde: filtroDesde } = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: ejecutivo } = await supabase
    .from('ejecutivos')
    .select('id, rol:roles(nombre)')
    .eq('user_id', user.id)
    .single()

  if (!ejecutivo) redirect('/portal')

  const ejId  = ejecutivo.id
  const rol   = (ejecutivo.rol as unknown as { nombre: string } | null)?.nombre

  // Construir consulta con filtros
  let query = supabase
    .from('cotizaciones_ejecutivo')
    .select(`
      cotizacion:cotizaciones(
        id, nombre, apellido, rut, email, estado, created_at, precio_total_uf,
        producto:productos(id, nombre)
      )
    `)
    .eq('ejecutivo_id', ejId)
    .order('cotizacion_id', { ascending: false })

  if (filtroEstado)  query = query.eq('cotizacion.estado', filtroEstado)
  if (filtroProducto) query = query.eq('cotizacion.producto_id', filtroProducto)
  if (filtroDesde)   query = query.gte('cotizacion.created_at', filtroDesde)

  const [{ data }, { data: productos }] = await Promise.all([
    query,
    supabase.from('productos').select('id, nombre').order('nombre'),
  ])

  type CotizRow = {
    cotizacion: {
      id: string
      nombre: string | null
      apellido: string | null
      rut: string | null
      email: string | null
      estado: string
      created_at: string
      precio_total_uf: number | null
      producto: { id: string; nombre: string } | null
    } | null
  }
  const lista = (data ?? []) as unknown as CotizRow[]
  const productosList = (productos ?? []) as { id: string; nombre: string }[]

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Mis Cotizaciones</h1>
          <p className="text-sm text-gray-500 mt-0.5">{lista.length} resultados</p>
        </div>
        <Link
          href="/seguros"
          className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-xl text-white hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#a6bf00' }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nueva Cotización
        </Link>
      </div>

      {/* Filtros */}
      <form method="GET" className="flex flex-wrap gap-3 mb-5">
        <select
          name="estado"
          defaultValue={filtroEstado ?? ''}
          className="px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
        >
          <option value="">Todos los estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="contratado">Contratado</option>
          <option value="abandonado">Abandonado</option>
        </select>

        <select
          name="producto"
          defaultValue={filtroProducto ?? ''}
          className="px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
        >
          <option value="">Todos los productos</option>
          {productosList.map((p) => (
            <option key={p.id} value={p.id}>{p.nombre}</option>
          ))}
        </select>

        <input
          type="date"
          name="desde"
          defaultValue={filtroDesde ?? ''}
          className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
        />

        <button
          type="submit"
          className="px-4 py-2 text-sm font-semibold rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Filtrar
        </button>
        {(filtroEstado || filtroProducto || filtroDesde) && (
          <Link
            href="/ejecutivo/cotizaciones"
            className="px-4 py-2 text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            Limpiar
          </Link>
        )}
      </form>

      {/* Tabla */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {lista.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-gray-400">No hay cotizaciones con los filtros aplicados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: '#f8faff' }}>
                  {['Nombre cliente', 'Producto', 'Estado', 'Fecha', 'Prima UF', 'Acciones'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {lista.map(({ cotizacion: c }) => {
                  if (!c) return null
                  const badge = ESTADO_BADGE[c.estado] ?? { label: c.estado, cls: 'bg-gray-100 text-gray-500' }
                  const puedeEditar = rol === 'correccion' && c.estado === 'pendiente'
                  return (
                    <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium" style={{ color: '#1b365d' }}>
                          {c.nombre ? `${c.nombre} ${c.apellido ?? ''}`.trim() : '—'}
                        </p>
                        {c.rut && <p className="text-xs text-gray-400 mt-0.5">{c.rut}</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {(c.producto as { nombre: string } | null)?.nombre ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400">
                        {formatFecha(c.created_at)}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium" style={{ color: '#345fb9' }}>
                        {c.precio_total_uf != null ? `${c.precio_total_uf} UF` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/ejecutivo/cotizaciones/${c.id}`}
                            className="text-xs font-semibold hover:underline"
                            style={{ color: '#345fb9' }}
                          >
                            Ver detalle
                          </Link>
                          {puedeEditar && (
                            <Link
                              href={`/ejecutivo/cotizaciones/${c.id}/editar`}
                              className="text-xs font-semibold hover:underline"
                              style={{ color: '#a6bf00' }}
                            >
                              Editar
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
