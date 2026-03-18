// Gestión de ejecutivos
// URL: /admin/ejecutivos

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import EjecutivoToggle from '@/components/admin/ejecutivo-toggle'

export const metadata: Metadata = { title: 'Ejecutivos — Admin CLC' }

const ROL_BADGE: Record<string, { label: string; bg: string; color: string }> = {
  administrador: { label: 'Administrador', bg: '#e8edf4', color: '#1b365d' },
  ejecutivo:     { label: 'Ejecutivo',     bg: '#dce8f5', color: '#345fb9' },
  correccion:    { label: 'Corrección',    bg: '#e0e8f5', color: '#4a75b3' },
}

export default async function EjecutivosPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('ejecutivos')
    .select('id, nombre, apellido, rut, email, telefono, activo, created_at, rol:roles(nombre)')
    .order('created_at', { ascending: false })

  type EjRow = {
    id: string; nombre: string; apellido: string; rut: string
    email: string; telefono: string | null; activo: boolean
    created_at: string; rol: { nombre: string } | null
  }
  const lista = (data ?? []) as unknown as EjRow[]

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Ejecutivos</h1>
          <p className="text-sm text-gray-500 mt-0.5">{lista.length} registros</p>
        </div>
        <Link
          href="/admin/ejecutivos/nuevo"
          className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-xl text-white hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#a6bf00' }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo Ejecutivo
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {lista.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-400 text-sm">No hay ejecutivos registrados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: '#f8faff' }}>
                  {['Nombre', 'RUT', 'Email', 'Rol', 'Estado', 'Acciones'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {lista.map((e) => {
                  const rolCfg = ROL_BADGE[e.rol?.nombre ?? ''] ?? { label: e.rol?.nombre ?? '—', bg: '#f3f4f6', color: '#6b7280' }
                  return (
                    <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium" style={{ color: '#1b365d' }}>
                          {e.nombre} {e.apellido}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{e.rut}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{e.email}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: rolCfg.bg, color: rolCfg.color }}>
                          {rolCfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <EjecutivoToggle id={e.id} activo={e.activo} />
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/ejecutivos/${e.id}`}
                          className="text-xs font-semibold hover:underline"
                          style={{ color: '#345fb9' }}
                        >
                          Editar
                        </Link>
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
