// Dashboard del ejecutivo de ventas
// URL: /ejecutivo

import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Mi Dashboard — Ejecutivo CLC' }

const ESTADO_BADGE: Record<string, string> = {
  pendiente:   'bg-amber-100 text-amber-700',
  contratado:  'bg-green-100 text-green-700',
  abandonado:  'bg-gray-100 text-gray-500',
}

function formatFecha(d: string) {
  return new Date(d).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default async function EjecutivoDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Obtener ejecutivo y sus datos
  const { data: ejecutivo } = await supabase
    .from('ejecutivos')
    .select('id, nombre, apellido, rol:roles(nombre)')
    .eq('user_id', user.id)
    .single()

  if (!ejecutivo) redirect('/portal')

  const ejId = ejecutivo.id

  // Inicio del mes actual
  const ahora      = new Date()
  const inicioMes  = new Date(ahora.getFullYear(), ahora.getMonth(), 1).toISOString()

  // Consultas en paralelo — vercel-react-best-practices: async-parallel
  const [
    cotizMesRes,
    contratosRes,
    primaRes,
    ultimasCotizRes,
  ] = await Promise.all([
    // Cotizaciones del mes de este ejecutivo
    supabase
      .from('cotizaciones_ejecutivo')
      .select('cotizacion_id, cotizacion:cotizaciones(created_at)', { count: 'exact' })
      .eq('ejecutivo_id', ejId)
      .gte('cotizacion.created_at', inicioMes),
    // Cotizaciones convertidas a contrato
    supabase
      .from('cotizaciones_ejecutivo')
      .select('cotizacion_id, cotizacion:cotizaciones(estado)', { count: 'exact' })
      .eq('ejecutivo_id', ejId)
      .eq('cotizacion.estado', 'contratado'),
    // Suma de primas de contratos vigentes de su cartera
    supabase
      .from('cotizaciones_ejecutivo')
      .select('cotizacion:cotizaciones(contratos(prima_mensual_uf))')
      .eq('ejecutivo_id', ejId),
    // Últimas 10 cotizaciones del ejecutivo
    supabase
      .from('cotizaciones_ejecutivo')
      .select('cotizacion:cotizaciones(id, nombre, apellido, estado, created_at, precio_total_uf, producto:productos(nombre))')
      .eq('ejecutivo_id', ejId)
      .order('cotizacion_id', { ascending: false })
      .limit(10),
  ])

  const cotizMes     = cotizMesRes.count ?? 0
  const convertidas  = contratosRes.count ?? 0
  const tasaConv     = cotizMes > 0 ? Math.round((convertidas / cotizMes) * 100) : 0

  // Sumar prima mensual de contratos vigentes
  type PrimaRow = { cotizacion: { contratos: Array<{ prima_mensual_uf: number }> | null } | null }
  const primaRows = (primaRes.data ?? []) as unknown as PrimaRow[]
  const primaTotal = primaRows.reduce((acc, row) => {
    const contratos = row.cotizacion?.contratos ?? []
    return acc + contratos.reduce((s, c) => s + (c.prima_mensual_uf ?? 0), 0)
  }, 0)

  type UltimaCotiz = {
    cotizacion: {
      id: string
      nombre: string | null
      apellido: string | null
      estado: string
      created_at: string
      precio_total_uf: number | null
      producto: { nombre: string } | null
    } | null
  }
  const ultimasCotiz = (ultimasCotizRes.data ?? []) as unknown as UltimaCotiz[]

  const stats = [
    { label: 'Cotizaciones este mes',    value: cotizMes,                   color: '#345fb9' },
    { label: 'Convertidas a contrato',   value: convertidas,                color: '#a6bf00' },
    { label: 'Tasa de conversión',       value: `${tasaConv}%`,             color: '#1b365d' },
    { label: 'Prima mensual cartera',    value: `${primaTotal.toFixed(2)} UF`, color: '#4a75b3' },
  ]

  return (
    <div className="max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>
          Hola, {ejecutivo.nombre}
        </h1>
        <p className="mt-1 text-sm text-gray-500">Tu resumen de actividad comercial</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
            <p className="mt-1 text-3xl font-bold" style={{ color: '#1b365d' }}>{value}</p>
            <div className="mt-2 h-1 rounded-full w-8" style={{ backgroundColor: color }} />
          </div>
        ))}
      </div>

      {/* Últimas cotizaciones */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>
            Últimas cotizaciones
          </h2>
          <Link
            href="/ejecutivo/cotizaciones"
            className="text-xs font-semibold hover:underline"
            style={{ color: '#345fb9' }}
          >
            Ver todas →
          </Link>
        </div>

        {ultimasCotiz.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-gray-400">Aún no tienes cotizaciones asignadas.</p>
            <Link
              href="/seguros"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-xl text-white hover:opacity-90 transition-opacity"
              style={{ backgroundColor: '#a6bf00' }}
            >
              Crear primera cotización
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: '#f8faff' }}>
                  {['Cliente', 'Producto', 'Estado', 'Fecha', 'Prima UF'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {ultimasCotiz.map(({ cotizacion: c }) => {
                  if (!c) return null
                  return (
                    <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium" style={{ color: '#1b365d' }}>
                          {c.nombre ? `${c.nombre} ${c.apellido ?? ''}`.trim() : '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {(c.producto as { nombre: string } | null)?.nombre ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ESTADO_BADGE[c.estado] ?? 'bg-gray-100 text-gray-500'}`}>
                          {c.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400">
                        {formatFecha(c.created_at)}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium" style={{ color: '#345fb9' }}>
                        {c.precio_total_uf != null ? `${c.precio_total_uf} UF` : '—'}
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
