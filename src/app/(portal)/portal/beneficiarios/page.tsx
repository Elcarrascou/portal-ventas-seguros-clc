// Listado de beneficiarios agrupados por contrato
// URL: /portal/beneficiarios

import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import BeneficiarioActions from '@/components/portal/beneficiarios-actions'

export const metadata: Metadata = { title: 'Beneficiarios — Seguros CLC' }

const PARENTESCO_LABEL: Record<string, string> = {
  conyuge: 'Cónyuge', hijo: 'Hijo/a', padre: 'Padre',
  madre: 'Madre', hermano: 'Hermano/a', otro: 'Otro',
}

export default async function BeneficiariosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data, error } = await supabase
    .from('beneficiarios')
    .select('*')
    .eq('user_id', user.id)
    .eq('activo', true)
    .order('created_at', { ascending: true })

  const beneficiarios = data ?? []

  const lista = beneficiarios as Array<{
    id: string; nombre: string; apellido: string; rut: string
    parentesco: string; porcentaje: number; activo: boolean
    contrato_id: string | null
  }>

  // Agrupar por contrato y calcular total %
  const porContrato = lista.reduce<Record<string, { nombre: string; poliza: string; items: typeof lista; totalPct: number }>>(
    (acc, b) => {
      const cid = b.contrato_id ?? 'sin-contrato'
      if (!acc[cid]) acc[cid] = {
        nombre: 'Seguro CLC',
        poliza: '—',
        items: [], totalPct: 0,
      }
      acc[cid].items.push(b)
      acc[cid].totalPct += b.porcentaje
      return acc
    }, {}
  )

  return (
    <div className="p-6 lg:p-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>Beneficiarios</h1>
          <p className="mt-1 text-sm text-gray-500">{lista.length} {lista.length === 1 ? 'beneficiario registrado' : 'beneficiarios registrados'}</p>
        </div>
        <Link href="/portal/beneficiarios/nuevo"
          className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-xl text-white shadow-sm hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#a6bf00' }}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Agregar Beneficiario
        </Link>
      </div>

      {lista.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#e8edf4' }}>
            <svg className="w-7 h-7" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          </div>
          <p className="font-semibold" style={{ color: '#1b365d' }}>Sin beneficiarios</p>
          <p className="text-sm text-gray-400 mt-1 mb-4">Designa beneficiarios para tus pólizas de seguro de vida.</p>
          <Link href="/portal/beneficiarios/nuevo"
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-5 py-2.5 rounded-xl text-white hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#a6bf00' }}>
            Agregar primer beneficiario
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(porContrato).map(([cid, grupo]) => {
            const pctUsado = Math.min(grupo.totalPct, 100)
            const sinAsignar = 100 - grupo.totalPct
            return (
              <div key={cid} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Cabecera contrato */}
                <div className="px-5 py-4 border-b border-gray-50" style={{ backgroundColor: '#f8faff' }}>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <p className="font-semibold text-sm" style={{ color: '#1b365d' }}>{grupo.nombre}</p>
                      <p className="text-xs text-gray-400">Póliza {grupo.poliza}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">% Asignado</p>
                      <p className={`text-sm font-bold ${grupo.totalPct > 100 ? 'text-red-600' : grupo.totalPct === 100 ? 'text-green-600' : ''}`}
                        style={grupo.totalPct <= 100 && grupo.totalPct < 100 ? { color: '#1b365d' } : {}}>
                        {grupo.totalPct}%
                      </p>
                    </div>
                  </div>
                  {/* Barra visual */}
                  <div className="mt-3 w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div className="h-2 rounded-full transition-all"
                      style={{
                        width: `${Math.min(pctUsado, 100)}%`,
                        backgroundColor: grupo.totalPct > 100 ? '#dc2626' : grupo.totalPct === 100 ? '#a6bf00' : '#345fb9',
                      }} />
                  </div>
                  {grupo.totalPct > 100 && (
                    <p className="text-xs text-red-500 mt-1">⚠ La suma de porcentajes supera el 100%. Ajusta los valores.</p>
                  )}
                  {sinAsignar > 0 && grupo.totalPct < 100 && (
                    <p className="text-xs text-gray-400 mt-1">{sinAsignar}% sin asignar</p>
                  )}
                </div>

                {/* Lista de beneficiarios */}
                <div className="divide-y divide-gray-50">
                  {grupo.items.map((b) => (
                    <div key={b.id} className="px-5 py-4 flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-sm" style={{ color: '#1b365d' }}>{b.nombre} {b.apellido}</p>
                          <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: '#e8edf4', color: '#345fb9' }}>
                            {PARENTESCO_LABEL[b.parentesco] ?? b.parentesco}
                          </span>
                          {!b.activo && <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-400">Inactivo</span>}
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">RUT: {b.rut}</p>
                      </div>
                      <div className="flex items-center gap-4 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-lg font-bold" style={{ color: '#1b365d' }}>{b.porcentaje}%</p>
                        </div>
                        <BeneficiarioActions id={b.id} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
