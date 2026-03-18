// Clientes del ejecutivo
// URL: /ejecutivo/clientes

import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Mis Clientes — Ejecutivo CLC' }

interface Props {
  searchParams: Promise<{ q?: string }>
}

export default async function ClientesEjecutivoPage({ searchParams }: Props) {
  const { q: busqueda } = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: ejecutivo } = await supabase
    .from('ejecutivos')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!ejecutivo) redirect('/portal')

  // Obtener cotizaciones del ejecutivo con datos del cliente
  const { data } = await supabase
    .from('cotizaciones_ejecutivo')
    .select('cotizacion:cotizaciones(nombre, apellido, rut, email, estado)')
    .eq('ejecutivo_id', ejecutivo.id)

  type ClienteRow = {
    nombre: string | null
    apellido: string | null
    rut: string | null
    email: string | null
    cotizaciones: number
    contratados: number
  }

  // Agrupar por RUT y contar cotizaciones
  const mapaClientes = new Map<string, ClienteRow>()
  type RawRow = { cotizacion: { nombre: string | null; apellido: string | null; rut: string | null; email: string | null; estado: string } | null }
  for (const row of (data ?? []) as unknown as RawRow[]) {
    const c = row.cotizacion
    if (!c || !c.rut) continue
    const key = c.rut
    if (!mapaClientes.has(key)) {
      mapaClientes.set(key, {
        nombre: c.nombre,
        apellido: c.apellido,
        rut: c.rut,
        email: c.email,
        cotizaciones: 0,
        contratados: 0,
      })
    }
    const cliente = mapaClientes.get(key)!
    cliente.cotizaciones++
    if (c.estado === 'contratado') cliente.contratados++
  }

  let clientes = Array.from(mapaClientes.values())

  // Filtro de búsqueda
  if (busqueda) {
    const q = busqueda.toLowerCase()
    clientes = clientes.filter((cl) =>
      `${cl.nombre ?? ''} ${cl.apellido ?? ''}`.toLowerCase().includes(q) ||
      (cl.rut ?? '').toLowerCase().includes(q) ||
      (cl.email ?? '').toLowerCase().includes(q)
    )
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Mis Clientes</h1>
          <p className="text-sm text-gray-500 mt-0.5">{clientes.length} clientes</p>
        </div>
      </div>

      {/* Búsqueda */}
      <form method="GET" className="mb-5">
        <div className="relative max-w-sm">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            name="q"
            defaultValue={busqueda ?? ''}
            placeholder="Buscar por nombre o RUT..."
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
      </form>

      {/* Lista */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {clientes.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-gray-400">
              {busqueda ? 'No se encontraron clientes con esa búsqueda.' : 'Aún no tienes clientes asociados.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: '#f8faff' }}>
                  {['Nombre', 'RUT', 'Email', 'Cotizaciones', 'Contratos', 'Acciones'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {clientes.map((cl) => (
                  <tr key={cl.rut} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium" style={{ color: '#1b365d' }}>
                        {cl.nombre ? `${cl.nombre} ${cl.apellido ?? ''}`.trim() : '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{cl.rut ?? '—'}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{cl.email ?? '—'}</td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: '#dce8f5', color: '#345fb9' }}
                      >
                        {cl.cotizaciones}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: cl.contratados > 0 ? '#dcfce7' : '#f3f4f6', color: cl.contratados > 0 ? '#15803d' : '#6b7280' }}
                      >
                        {cl.contratados}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/ejecutivo/cotizaciones?q=${encodeURIComponent(cl.rut ?? '')}`}
                        className="text-xs font-semibold hover:underline"
                        style={{ color: '#345fb9' }}
                      >
                        Ver cotizaciones
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
