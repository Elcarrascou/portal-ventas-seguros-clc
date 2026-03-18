// Dashboard del panel de administración
// URL: /admin

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Dashboard Admin — Seguros CLC' }

function StatCard({
  label, value, sub, color, icon,
}: {
  label: string; value: number | string; sub?: string
  color: string; icon: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
          <p className="mt-1 text-3xl font-bold" style={{ color: '#1b365d' }}>{value}</p>
          {sub && <p className="mt-0.5 text-xs text-gray-400">{sub}</p>}
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: color + '1a' }}>
          <div style={{ color }}>{icon}</div>
        </div>
      </div>
    </div>
  )
}

const ESTADO_BADGE: Record<string, string> = {
  pendiente:   'bg-amber-100 text-amber-700',
  contratado:  'bg-green-100 text-green-700',
  abandonado:  'bg-gray-100 text-gray-500',
}

function formatFecha(d: string) {
  return new Date(d).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default async function AdminDashboard() {
  const supabase = await createClient()

  // Consultas en paralelo — vercel-react-best-practices: async-parallel
  const [
    cotizTotalRes,
    contratosTotalRes,
    perfilesTotalRes,
    siniestrosPendRes,
    reembolsosRevRes,
    ultimasCotizRes,
    cotizMesesRes,
  ] = await Promise.all([
    supabase.from('cotizaciones').select('*', { count: 'exact', head: true }),
    supabase.from('contratos').select('*', { count: 'exact', head: true }).eq('estado', 'vigente'),
    supabase.from('perfiles').select('*', { count: 'exact', head: true }),
    supabase.from('siniestros').select('*', { count: 'exact', head: true })
      .in('estado', ['ingresado', 'en_revision']),
    supabase.from('reembolsos').select('*', { count: 'exact', head: true })
      .eq('estado', 'en_revision'),
    supabase.from('cotizaciones')
      .select('id, nombre, apellido, email, estado, created_at, producto:productos(nombre)')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('cotizaciones')
      .select('created_at')
      .gte('created_at', new Date(Date.now() - 6 * 30 * 24 * 3600000).toISOString()),
  ])

  const totalCotiz      = cotizTotalRes.count ?? 0
  const totalContratos  = contratosTotalRes.count ?? 0
  const totalAsegurados = perfilesTotalRes.count ?? 0
  const sinPendientes   = siniestrosPendRes.count ?? 0
  const reembolsosRev   = reembolsosRevRes.count ?? 0

  // Agrupar cotizaciones por mes (últimos 6)
  const mesesMap: Record<string, number> = {}
  const ahora = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1)
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    mesesMap[k] = 0
  }
  for (const c of cotizMesesRes.data ?? []) {
    const d = new Date(c.created_at)
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (k in mesesMap) mesesMap[k]++
  }
  const mesesData = Object.entries(mesesMap)
  const maxVal    = Math.max(...mesesData.map(([, v]) => v), 1)

  type UltimaCotiz = {
    id: string; nombre: string | null; apellido: string | null
    email: string | null; estado: string; created_at: string
    producto: { nombre: string } | null
  }
  const ultimas = (ultimasCotizRes.data ?? []) as unknown as UltimaCotiz[]

  return (
    <div className="max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Resumen general del portal Seguros CLC</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Cotizaciones" value={totalCotiz} sub="total histórico" color="#345fb9"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>}
        />
        <StatCard label="Contratos vigentes" value={totalContratos} color="#a6bf00"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>}
        />
        <StatCard label="Asegurados" value={totalAsegurados} color="#1b365d"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>}
        />
        <StatCard label="Siniestros pendientes" value={sinPendientes} color="#dc2626"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" /></svg>}
        />
        <StatCard label="Reembolsos en revisión" value={reembolsosRev} color="#d97706"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 14.25l6-6m4.5-3.493V21.75l-3.75-1.5-3.75 1.5-3.75-1.5-3.75 1.5V4.757c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0c1.1.128 1.907 1.077 1.907 2.185z" /></svg>}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico cotizaciones por mes */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-sm font-semibold mb-5" style={{ color: '#1b365d' }}>
            Cotizaciones — últimos 6 meses
          </h2>
          <div className="flex items-end gap-2 h-32">
            {mesesData.map(([mes, count]) => {
              const pct = maxVal > 0 ? (count / maxVal) * 100 : 0
              const label = new Date(mes + '-01T12:00:00').toLocaleDateString('es-CL', { month: 'short' })
              return (
                <div key={mes} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs font-semibold text-gray-600">{count}</span>
                  <div className="w-full rounded-t-lg transition-all"
                    style={{ height: `${Math.max(pct, 4)}%`, backgroundColor: '#345fb9', minHeight: 4 }} />
                  <span className="text-[10px] text-gray-400 capitalize">{label}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Últimas cotizaciones */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Últimas cotizaciones</h2>
          </div>
          <div className="space-y-3">
            {ultimas.length === 0 ? (
              <p className="text-sm text-gray-400">Sin cotizaciones.</p>
            ) : ultimas.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium truncate" style={{ color: '#1b365d' }}>
                    {c.nombre ? `${c.nombre} ${c.apellido ?? ''}`.trim() : c.email ?? '—'}
                  </p>
                  <p className="text-xs text-gray-400">{(c.producto as { nombre: string } | null)?.nombre ?? '—'} · {formatFecha(c.created_at)}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold flex-shrink-0 ${ESTADO_BADGE[c.estado] ?? 'bg-gray-100 text-gray-500'}`}>
                  {c.estado}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-gray-50 text-right">
            <Link href="/admin/ejecutivos" className="text-xs font-semibold hover:underline"
              style={{ color: '#345fb9' }}>
              Ver ejecutivos →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
