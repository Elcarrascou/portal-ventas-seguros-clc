// Dashboard principal del portal del asegurado
// URL: /portal

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ufAPesos, formatPesos } from '@/constants/uf'
import AvisosPopup from '@/components/portal/avisos-popup'
import { getUFHoy } from '@/lib/uf-server'

export const metadata: Metadata = {
  title: 'Mi Portal — Seguros CLC',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatFechaCorta(dateStr: string) {
  return new Date(dateStr.replace(' ', 'T')).toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'short',
  })
}

function proximoPago() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth() + 1, 1).toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'long',
  })
}

function saludoHora() {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

function fechaLarga() {
  return new Date().toLocaleDateString('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const BADGE_ESTADO: Record<string, { label: string; dot: string; text: string }> = {
  ingresado:   { label: 'Ingresado',   dot: '#6b7fd7', text: '#345fb9' },
  en_revision: { label: 'En revisión', dot: '#f59e0b', text: '#92400e' },
  aprobado:    { label: 'Aprobado',    dot: '#22c55e', text: '#166534' },
  rechazado:   { label: 'Rechazado',   dot: '#ef4444', text: '#7f1d1d' },
  pagado:      { label: 'Pagado',      dot: '#10b981', text: '#065f46' },
}

// ── KPI Card ──────────────────────────────────────────────────────────────────

function KpiCard({
  label,
  value,
  sub,
  subColor,
  icon,
}: {
  label: string
  value: string | number
  sub?: string
  subColor?: string
  icon: React.ReactNode
}) {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e8edf4',
        borderRadius: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        padding: '20px 24px',
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <p
          className="text-[11px] uppercase tracking-[0.08em]"
          style={{ color: '#8896a7', fontWeight: 600 }}
        >
          {label}
        </p>
        <div
          className="w-10 h-10 rounded-[10px] flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: 'rgba(52,95,185,0.08)' }}
        >
          <span style={{ color: '#345fb9' }}>{icon}</span>
        </div>
      </div>
      <p
        className="leading-none"
        style={{ fontSize: 28, fontWeight: 700, color: '#1b365d' }}
      >
        {value}
      </p>
      {sub && (
        <p
          className="text-[12px] mt-1.5"
          style={{ color: subColor ?? '#8896a7' }}
        >
          {sub}
        </p>
      )}
    </div>
  )
}

// ── Iconos para KPI ───────────────────────────────────────────────────────────

const IconDoc = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round"
      d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
)
const IconAlert = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round"
      d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
  </svg>
)
const IconReceipt = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round"
      d="M9 14.25l6-6m4.5-3.493V21.75l-3.75-1.5-3.75 1.5-3.75-1.5-3.75 1.5V4.757c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0c1.1.128 1.907 1.077 1.907 2.185z" />
  </svg>
)
const IconCalendar = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round"
      d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
  </svg>
)

// ── Página ────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    valorUF,
    perfilResult,
    polizasCountResult,
    contratosResult,
    siniestrosCountResult,
    ultimosSiniestrosResult,
    reembolsosCountResult,
    ultimosReembolsosResult,
  ] = await Promise.all([
    getUFHoy(),
    supabase.from('perfiles').select('nombre, apellido').eq('id', user.id).single(),
    supabase
      .from('contratos')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('estado', 'vigente'),
    supabase
      .from('contratos')
      .select('id, numero_poliza, prima_mensual_uf, estado, nombre_producto')
      .eq('user_id', user.id)
      .eq('estado', 'vigente')
      .order('fecha_inicio', { ascending: false }),
    supabase.from('siniestros').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase
      .from('siniestros')
      .select('id, estado, descripcion, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(3),
    supabase.from('reembolsos').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase
      .from('reembolsos')
      .select('id, estado, tipo_atencion, beneficiario_nombre, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(3),
  ])

  const perfil          = perfilResult.data
  const polizasCount    = polizasCountResult.count ?? 0
  const contratos       = contratosResult.data ?? []
  const totalSiniestros = siniestrosCountResult.count ?? 0
  const siniestros      = (ultimosSiniestrosResult.data ?? []) as Array<{ id: string; estado: string; descripcion: string; created_at: string }>
  const totalReembolsos = reembolsosCountResult.count ?? 0
  const reembolsos      = (ultimosReembolsosResult.data ?? []) as Array<{ id: string; estado: string; tipo_atencion: string; beneficiario_nombre: string; created_at: string }>

  const nombreDisplay = perfil?.nombre
    ? `${perfil.nombre} ${perfil.apellido ?? ''}`.trim()
    : (user.email?.split('@')[0] ?? 'Asegurado')

  const primerContrato = contratos[0] as {
    id: string
    numero_poliza: string
    prima_mensual_uf: number
    estado: string
    nombre_producto: string | null
  } | undefined

  // Actividad combinada ordenada por fecha
  const actividad = [
    ...siniestros.map(s => ({ tipo: 'siniestro' as const, id: s.id, label: s.descripcion, estado: s.estado, fecha: s.created_at })),
    ...reembolsos.map(r => ({ tipo: 'reembolso' as const, id: r.id, label: r.beneficiario_nombre + ' · ' + r.tipo_atencion, estado: r.estado, fecha: r.created_at })),
  ].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 5)

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    border: '1px solid #e8edf4',
    borderRadius: 12,
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
    overflow: 'hidden',
  }

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1400 }}>
      <AvisosPopup />

      {/* ── Cabecera ── */}
      <div
        style={{
          marginBottom: 28,
          paddingBottom: 24,
          borderBottom: '1px solid #e5e7eb',
        }}
      >
        <p
          className="text-[12px] font-medium capitalize"
          style={{ color: '#8896a7' }}
        >
          {saludoHora()} · {fechaLarga()}
        </p>
        <h1
          style={{
            marginTop: 4,
            fontSize: 24,
            fontWeight: 700,
            color: '#1b365d',
            letterSpacing: '-0.02em',
          }}
        >
          {nombreDisplay}
        </h1>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <KpiCard
          label="Pólizas"
          value={polizasCount}
          sub={polizasCount === 1 ? 'vigente' : 'vigentes'}
          subColor="#22c55e"
          icon={<IconDoc />}
        />
        <KpiCard
          label="Siniestros"
          value={totalSiniestros}
          sub="registrados"
          subColor={totalSiniestros > 0 ? '#d97706' : '#8896a7'}
          icon={<IconAlert />}
        />
        <KpiCard
          label="Reembolsos"
          value={totalReembolsos}
          sub="solicitados"
          subColor="#345fb9"
          icon={<IconReceipt />}
        />
        <KpiCard
          label="Próximo pago"
          value={primerContrato ? `${primerContrato.prima_mensual_uf} UF` : '—'}
          sub={primerContrato ? formatPesos(ufAPesos(primerContrato.prima_mensual_uf, valorUF)) : 'Sin pólizas'}
          subColor="#8896a7"
          icon={<IconCalendar />}
        />
      </div>

      {/* ── Cuerpo 70/30 ── */}
      <div className="flex flex-col lg:flex-row gap-6">

        {/* ── Columna principal ── */}
        <div className="flex-1 min-w-0 space-y-5 order-2 lg:order-1">

          {/* Pólizas activas — mini tabla */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.08em]"
                style={{ color: '#8896a7' }}
              >
                Pólizas activas
              </p>
              <Link
                href="/portal/polizas"
                className="text-[12px] font-medium transition-colors hover:underline"
                style={{ color: '#345fb9' }}
              >
                Ver todas →
              </Link>
            </div>

            <div style={cardStyle}>
              {contratos.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <p className="text-sm text-gray-400 mb-2">Sin pólizas activas aún</p>
                  <Link href="/seguros" className="text-sm font-medium" style={{ color: '#345fb9' }}>
                    Explorar seguros →
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #f0f2f5' }}>
                        {['Seguro', 'N° Póliza', 'Prima', 'Estado', ''].map(h => (
                          <th
                            key={h}
                            style={{
                              textAlign: 'left',
                              padding: '8px 16px',
                              fontSize: 10,
                              fontWeight: 600,
                              textTransform: 'uppercase',
                              letterSpacing: '0.06em',
                              color: '#8896a7',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(contratos as Array<{
                        id: string
                        numero_poliza: string
                        prima_mensual_uf: number
                        nombre_producto: string | null
                      }>).map((c, i) => (
                        <tr
                          key={c.id}
                          className="hover:bg-[#f8fafc] transition-colors"
                          style={{ borderTop: i > 0 ? '1px solid #f0f2f5' : undefined }}
                        >
                          <td style={{ padding: '12px 16px' }}>
                            <div className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#22c55e' }} />
                              <span className="text-[13px] font-[600]" style={{ color: '#1b365d' }}>
                                {c.nombre_producto ?? 'Seguro CLC'}
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span className="text-[12px]" style={{ fontFamily: 'monospace', color: '#8896a7' }}>
                              {c.numero_poliza}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <p className="text-[13px] font-[600]" style={{ color: '#1b365d' }}>
                              {c.prima_mensual_uf} UF
                            </p>
                            <p className="text-[11px]" style={{ color: '#9aaabf' }}>
                              {formatPesos(ufAPesos(c.prima_mensual_uf, valorUF))}/mes
                            </p>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span
                              className="text-[11px] px-2 py-0.5 rounded-full"
                              style={{ backgroundColor: '#f0fdf4', color: '#166534', fontWeight: 600 }}
                            >
                              Vigente
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                            <Link
                              href={`/portal/polizas/${c.id}`}
                              className="text-[12px] font-[600] hover:opacity-70 transition-opacity"
                              style={{ color: '#345fb9' }}
                            >
                              Ver →
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* Actividad reciente */}
          {actividad.length > 0 && (
            <section>
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.08em] mb-2"
                style={{ color: '#8896a7' }}
              >
                Actividad reciente
              </p>
              <div style={cardStyle}>
                {actividad.map((item, i) => {
                  const cfg = BADGE_ESTADO[item.estado] ?? { label: item.estado, dot: '#9aaabf', text: '#1b365d' }
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 px-4"
                      style={{
                        height: 48,
                        borderTop: i > 0 ? '1px solid #f0f2f5' : undefined,
                      }}
                    >
                      <span
                        className="text-[10px] font-semibold px-1.5 py-0.5 rounded flex-shrink-0"
                        style={{
                          backgroundColor: item.tipo === 'siniestro' ? '#e8edf4' : '#f0f7e0',
                          color: item.tipo === 'siniestro' ? '#345fb9' : '#6b8f00',
                        }}
                      >
                        {item.tipo === 'siniestro' ? 'SIN' : 'REM'}
                      </span>
                      <p className="flex-1 text-[13px] truncate" style={{ color: '#1b365d' }}>
                        {item.label}
                      </p>
                      <span
                        className="text-[11px] font-medium flex-shrink-0 flex items-center gap-1"
                        style={{ color: cfg.text }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cfg.dot }} />
                        {cfg.label}
                      </span>
                      <span className="text-[11px] flex-shrink-0 ml-2" style={{ color: '#9aaabf' }}>
                        {formatFechaCorta(item.fecha)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </section>
          )}
        </div>

        {/* ── Panel derecho — en mobile va primero (order-1) ── */}
        <div className="lg:w-56 xl:w-64 flex flex-col gap-5 flex-shrink-0 order-1 lg:order-2">

          {/* Acciones rápidas */}
          <section>
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.08em] mb-2"
              style={{ color: '#8896a7' }}
            >
              Acciones rápidas
            </p>
            <div className="flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0 lg:overflow-x-visible">
              <Link
                href="/portal/siniestros/nuevo"
                className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-lg text-[13px] font-semibold text-white transition-opacity hover:opacity-90 lg:w-full"
                style={{ backgroundColor: '#a6bf00', minWidth: 180 }}
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Denunciar siniestro
              </Link>
              <Link
                href="/portal/reembolsos/nuevo"
                className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-lg text-[13px] font-semibold transition-colors lg:w-full"
                style={{ border: '1px solid #d1d5db', color: '#1b365d', backgroundColor: '#fff', minWidth: 180 }}
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Solicitar reembolso
              </Link>
              <Link
                href="/portal/polizas"
                className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-lg text-[13px] font-medium transition-colors lg:w-full"
                style={{ border: '1px solid #d1d5db', color: '#345fb9', backgroundColor: '#fff', minWidth: 160 }}
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
                Ver mis pólizas
              </Link>
            </div>
          </section>

          {/* Próximo pago */}
          {primerContrato && (
            <section>
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.08em] mb-2"
                style={{ color: '#8896a7' }}
              >
                Próximo pago
              </p>
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e8edf4',
                  borderRadius: 12,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                  padding: '16px',
                }}
              >
                <p className="text-[22px] font-bold leading-tight" style={{ color: '#1b365d' }}>
                  {primerContrato.prima_mensual_uf} UF
                </p>
                <p className="text-[13px] font-medium mt-0.5" style={{ color: '#345fb9' }}>
                  {formatPesos(ufAPesos(primerContrato.prima_mensual_uf, valorUF))}
                </p>
                <div
                  className="mt-3 pt-3 flex items-center gap-1.5"
                  style={{ borderTop: '1px solid #f0f2f5' }}
                >
                  <svg
                    className="w-3.5 h-3.5 flex-shrink-0"
                    style={{ color: '#8896a7' }}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
                  </svg>
                  <p className="text-[12px]" style={{ color: '#8896a7' }}>
                    1° de {proximoPago().split(' de ')[1]}
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
