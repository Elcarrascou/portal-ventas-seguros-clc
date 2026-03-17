// Dashboard principal del portal del asegurado
// URL: /portal

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ufAPesos, formatPesos, VALOR_UF_HOY } from '@/constants/uf'

export const metadata: Metadata = {
  title: 'Mi Portal — Seguros CLC',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatFecha(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function proximoPrimerMes() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth() + 1, 1).toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'long',
  })
}

const BADGE_ESTADO: Record<string, string> = {
  ingresado:   'bg-blue-100 text-blue-700',
  en_revision: 'bg-amber-100 text-amber-700',
  aprobado:    'bg-green-100 text-green-700',
  rechazado:   'bg-red-100 text-red-700',
  pagado:      'bg-emerald-100 text-emerald-800',
}

// ── Tarjeta resumen ───────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string
  value: string | number
  sub?: string
  icon: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
          <p className="mt-1 text-3xl font-bold" style={{ color: '#1b365d' }}>{value}</p>
          {sub && <p className="mt-0.5 text-xs text-gray-400">{sub}</p>}
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: '#e8edf4' }}
        >
          {icon}
        </div>
      </div>
    </div>
  )
}

// ── Página ────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Consultas en paralelo — vercel-react-best-practices: async-parallel
  const [perfilResult, contratosResult, siniestrosCountResult, ultimoSiniestroResult] =
    await Promise.all([
      supabase.from('perfiles').select('nombre, apellido').eq('id', user.id).single(),
      supabase
        .from('contratos')
        .select('*, cotizacion:cotizaciones(producto:productos(nombre, slug), plan:planes(nombre))')
        .eq('user_id', user.id)
        .eq('estado', 'vigente')
        .order('fecha_inicio', { ascending: false }),
      supabase
        .from('siniestros')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id),
      supabase
        .from('siniestros')
        .select('id, estado, descripcion, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ])

  const perfil        = perfilResult.data
  const contratos     = contratosResult.data ?? []
  const totalSiniestros = siniestrosCountResult.count ?? 0
  const ultimoSiniestro = ultimoSiniestroResult.data

  const nombreDisplay = perfil?.nombre ?? user.email?.split('@')[0] ?? 'Asegurado'
  const primerContrato = contratos[0] as typeof contratos[0] & {
    cotizacion: { producto: { nombre: string; slug: string }; plan: { nombre: string } } | null
  } | undefined

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      {/* Encabezado */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>
          Hola, {perfil?.nombre ? `${perfil.nombre} ${perfil.apellido ?? ''}`.trim() : nombreDisplay} 👋
        </h1>
        <p className="mt-1 text-gray-500 text-sm">Bienvenido a tu portal de seguros Clínica Las Condes.</p>
      </div>

      {/* Tarjetas resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          label="Pólizas Activas"
          value={contratos.length}
          sub={contratos.length === 1 ? 'contrato vigente' : 'contratos vigentes'}
          icon={
            <svg className="w-5 h-5" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
            </svg>
          }
        />
        <StatCard
          label="Siniestros"
          value={totalSiniestros}
          sub="denuncias registradas"
          icon={
            <svg className="w-5 h-5" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
          }
        />
        <StatCard
          label="Próximo Pago"
          value={primerContrato ? `${primerContrato.prima_mensual_uf} UF` : '—'}
          sub={primerContrato ? `${formatPesos(ufAPesos(primerContrato.prima_mensual_uf))} · 1° ${proximoPrimerMes()}` : 'Sin pólizas activas'}
          icon={
            <svg className="w-5 h-5" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
            </svg>
          }
        />
      </div>

      {/* CTA denunciar siniestro */}
      <div className="mb-8">
        <Link
          href="/portal/siniestros/nuevo"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white text-sm shadow-md hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#a6bf00' }}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Denunciar Siniestro
        </Link>
      </div>

      {/* Lista de contratos activos */}
      <section>
        <h2 className="text-base font-semibold mb-3" style={{ color: '#1b365d' }}>
          Mis Pólizas Activas
        </h2>

        {contratos.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
            <p className="text-gray-400 text-sm mb-3">Aún no tienes pólizas activas.</p>
            <Link
              href="/seguros"
              className="text-sm font-medium underline"
              style={{ color: '#345fb9' }}
            >
              Explorar seguros disponibles →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {(contratos as Array<{
              id: string
              numero_poliza: string
              prima_mensual_uf: number
              fecha_inicio: string
              fecha_termino: string
              estado: string
              cotizacion: { producto: { nombre: string; slug: string }; plan: { nombre: string } } | null
            }>).map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate" style={{ color: '#1b365d' }}>
                    {c.cotizacion?.producto?.nombre ?? 'Seguro'}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Póliza {c.numero_poliza} · Plan {c.cotizacion?.plan?.nombre ?? '—'}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Vigencia: {formatFecha(c.fecha_inicio)} al {formatFecha(c.fecha_termino)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-bold" style={{ color: '#1b365d' }}>{c.prima_mensual_uf} UF/mes</p>
                    <p className="text-xs text-gray-400">{formatPesos(ufAPesos(c.prima_mensual_uf))}</p>
                  </div>
                  <Link
                    href={`/portal/polizas/${c.id}`}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors hover:bg-blue-50"
                    style={{ color: '#345fb9', borderColor: '#345fb9' }}
                  >
                    Ver
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Último siniestro */}
      {ultimoSiniestro && (
        <section className="mt-8">
          <h2 className="text-base font-semibold mb-3" style={{ color: '#1b365d' }}>
            Último Siniestro
          </h2>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: '#1b365d' }}>
                {ultimoSiniestro.descripcion}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{formatFecha(ultimoSiniestro.created_at)}</p>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${BADGE_ESTADO[ultimoSiniestro.estado] ?? 'bg-gray-100 text-gray-600'}`}>
              {ultimoSiniestro.estado.replace('_', ' ')}
            </span>
          </div>
        </section>
      )}
    </div>
  )
}
