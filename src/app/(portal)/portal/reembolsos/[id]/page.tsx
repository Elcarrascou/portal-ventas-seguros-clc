// Detalle de reembolso individual — Client Component con pestañas
// URL: /portal/reembolsos/[id]
'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { formatPesos } from '@/constants/uf'

/* ─── Colores ─────────────────────────────────────────────────── */
const C = {
  azul:   '#345fb9',
  marino: '#1b365d',
  verde:  '#a6bf00',
  muted:  '#8896a7',
  bg:     '#f8fafc',
  border: '#e5e7eb',
}

/* ─── Tipos ───────────────────────────────────────────────────── */
type TabId = 'resumen' | 'documentos'

type Reembolso = {
  id: string
  tipo_atencion: string
  beneficiario_nombre: string
  fecha_atencion: string
  created_at: string
  estado: string
  monto_solicitado_reembolso: number
  monto_aprobado: number | null
  observaciones: string | null
  contrato_id: string | null
  user_id: string
  contrato: {
    numero_poliza: string
    nombre_producto: string | null
  } | null
}

/* ─── Helpers de formato ──────────────────────────────────────── */
function fmt(dateStr: string, opts?: Intl.DateTimeFormatOptions) {
  const d = new Date(
    dateStr.length === 10
      ? dateStr + 'T00:00:00'
      : dateStr.replace(' ', 'T')
  )
  return d.toLocaleDateString('es-CL', opts ?? { day: 'numeric', month: 'long', year: 'numeric' })
}

/* ─── Sub-componentes ─────────────────────────────────────────── */

function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-gray-100 rounded-2xl h-28" />
      ))}
    </div>
  )
}

function TabBar({ active, onChange }: { active: TabId; onChange: (t: TabId) => void }) {
  const tabs: { id: TabId; label: string }[] = [
    { id: 'resumen',    label: 'Resumen' },
    { id: 'documentos', label: 'Documentos' },
  ]
  return (
    <div
      className="flex gap-0.5 overflow-x-auto pb-0.5 mb-6 border-b scrollbar-none"
      style={{ borderColor: C.border }}
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className="flex-shrink-0 px-3.5 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap"
          style={{
            color: active === t.id ? C.marino : C.muted,
            borderBottom: active === t.id ? `2px solid ${C.azul}` : '2px solid transparent',
            marginBottom: -1,
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2
      className="text-[11px] font-semibold uppercase tracking-wide mb-4"
      style={{ color: C.muted }}
    >
      {children}
    </h2>
  )
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div
      className="flex items-start justify-between gap-4 py-3 border-b last:border-0"
      style={{ borderColor: C.border }}
    >
      <span className="text-[13px]" style={{ color: C.muted }}>
        {label}
      </span>
      <span
        className="text-[13px] font-medium text-right"
        style={{ color: C.marino }}
      >
        {value ?? '—'}
      </span>
    </div>
  )
}

function SectionCard({
  children,
  className,
  style,
}: {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm p-5 ${className ?? ''}`}
      style={{ border: `1px solid ${C.border}`, ...style }}
    >
      {children}
    </div>
  )
}

function Badge({
  label,
  variant = 'default',
}: {
  label: string
  variant?: 'default' | 'green' | 'amber' | 'red' | 'blue' | 'gray'
}) {
  const styles: Record<string, { bg: string; color: string }> = {
    default: { bg: '#e8edf4',              color: C.azul    },
    green:   { bg: 'rgba(34,197,94,0.1)',  color: '#16a34a' },
    amber:   { bg: 'rgba(245,158,11,0.1)', color: '#d97706' },
    red:     { bg: 'rgba(239,68,68,0.1)',  color: '#dc2626' },
    blue:    { bg: '#dbeafe',              color: '#1d4ed8' },
    gray:    { bg: '#f3f4f6',              color: '#6b7280' },
  }
  const s = styles[variant]
  return (
    <span
      className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
      style={{ backgroundColor: s.bg, color: s.color }}
    >
      {label}
    </span>
  )
}

function estadoBadge(estado: string) {
  const map: Record<string, { label: string; variant: 'green' | 'amber' | 'red' | 'blue' | 'gray' }> = {
    pagado:     { label: 'Pagado',      variant: 'green' },
    aprobado:   { label: 'Aprobado',    variant: 'green' },
    ingresado:  { label: 'Ingresado',   variant: 'blue'  },
    pendiente:  { label: 'Pendiente',   variant: 'blue'  },
    en_revision:{ label: 'En revisión', variant: 'amber' },
    rechazado:  { label: 'Rechazado',   variant: 'red'   },
    anulado:    { label: 'Anulado',     variant: 'gray'  },
  }
  const m = map[estado] ?? { label: estado, variant: 'gray' as const }
  return <Badge label={m.label} variant={m.variant} />
}

/* ─── Hero Card ───────────────────────────────────────────────── */
function HeroCard({ r }: { r: Reembolso }) {
  const TIPO: Record<string, string> = {
    urgencia:        'Urgencia',
    consulta:        'Consulta',
    examen:          'Examen',
    hospitalizacion: 'Hospitalización',
    cirugia:         'Cirugía',
    otro:            'Otro',
  }

  return (
    <div
      className="rounded-2xl p-5 mb-5 flex items-start justify-between gap-4 flex-wrap"
      style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}
    >
      {/* Izquierda */}
      <div className="flex-1 min-w-0">
        <div className="mb-2">{estadoBadge(r.estado)}</div>
        <h1 className="text-[20px] font-bold leading-snug" style={{ color: C.marino }}>
          Reembolso — {TIPO[r.tipo_atencion] ?? r.tipo_atencion}
        </h1>
        <p className="text-[13px] mt-1" style={{ color: C.muted }}>
          Beneficiario: {r.beneficiario_nombre}
        </p>
        {r.contrato_id && (
          <Link
            href={`/portal/polizas/${r.contrato_id}`}
            className="inline-block text-[12px] mt-1 underline underline-offset-2 hover:opacity-70 transition-opacity"
            style={{ color: C.azul }}
          >
            Póliza {r.contrato?.numero_poliza ?? '—'}
          </Link>
        )}
      </div>

      {/* Derecha — montos */}
      <div
        className="flex-shrink-0 rounded-xl px-4 py-3 min-w-[140px]"
        style={{ backgroundColor: '#fff', border: `1px solid ${C.border}` }}
      >
        <p
          className="text-[11px] font-semibold uppercase tracking-wide mb-1"
          style={{ color: C.muted }}
        >
          Monto solicitado
        </p>
        <p className="text-[20px] font-bold leading-none" style={{ color: C.marino }}>
          {formatPesos(r.monto_solicitado_reembolso)}
        </p>
        {r.monto_aprobado != null && (
          <div className="mt-2 pt-2" style={{ borderTop: `1px solid ${C.border}` }}>
            <p className="text-[10px] uppercase tracking-wide" style={{ color: C.muted }}>
              Monto aprobado
            </p>
            <p className="text-[16px] font-bold" style={{ color: '#16a34a' }}>
              {formatPesos(r.monto_aprobado)}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Tabs ────────────────────────────────────────────────────── */

function TabResumen({ r }: { r: Reembolso }) {
  const TIPO: Record<string, string> = {
    urgencia:        'Urgencia',
    consulta:        'Consulta',
    examen:          'Examen',
    hospitalizacion: 'Hospitalización',
    cirugia:         'Cirugía',
    otro:            'Otro',
  }

  const hayMontos = r.monto_aprobado != null && r.monto_solicitado_reembolso > 0
  const pct = hayMontos
    ? Math.min((r.monto_aprobado! / r.monto_solicitado_reembolso) * 100, 100)
    : 0

  const ESTADO_DESC: Record<string, string> = {
    pagado:     'Aprobado y depositado en tu cuenta',
    aprobado:   'Aprobado y depositado en tu cuenta',
    en_revision:'En revisión por nuestro equipo',
    ingresado:  'Solicitud recibida, pendiente de revisión',
    pendiente:  'Solicitud recibida, pendiente de revisión',
    rechazado:  'Solicitud no aprobada',
  }

  return (
    <div
      className="grid gap-4"
      style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}
    >
      {/* Datos de la solicitud */}
      <SectionCard>
        <SectionTitle>Datos de la solicitud</SectionTitle>
        <InfoRow label="Beneficiario"      value={r.beneficiario_nombre} />
        <InfoRow
          label="Tipo de atención"
          value={TIPO[r.tipo_atencion] ?? r.tipo_atencion}
        />
        <InfoRow label="Fecha de atención"  value={fmt(r.fecha_atencion)} />
        <InfoRow label="Fecha de solicitud" value={fmt(r.created_at)} />
        <InfoRow
          label="Póliza"
          value={
            r.contrato_id ? (
              <Link
                href={`/portal/polizas/${r.contrato_id}`}
                className="underline underline-offset-2 hover:opacity-70 transition-opacity"
                style={{ color: C.azul }}
              >
                {r.contrato?.numero_poliza ?? '—'}
              </Link>
            ) : (
              r.contrato?.numero_poliza ?? '—'
            )
          }
        />
      </SectionCard>

      {/* Montos y resolución */}
      <SectionCard>
        <SectionTitle>Montos y resolución</SectionTitle>
        <InfoRow
          label="Monto solicitado"
          value={formatPesos(r.monto_solicitado_reembolso)}
        />
        <InfoRow
          label="Monto aprobado"
          value={
            r.monto_aprobado != null ? (
              <span style={{ color: '#16a34a' }}>
                {formatPesos(r.monto_aprobado)}
              </span>
            ) : null
          }
        />

        {/* Barra de progreso */}
        {hayMontos && (
          <div className="mt-3">
            <div
              className="w-full rounded"
              style={{ height: 6, backgroundColor: C.border }}
            >
              <div
                className="h-full rounded transition-all"
                style={{ width: `${pct}%`, backgroundColor: C.verde }}
              />
            </div>
            <p className="text-[11px] mt-1 text-right" style={{ color: C.muted }}>
              {pct.toFixed(0)}% aprobado
            </p>
          </div>
        )}

        {/* Badge + descripción estado */}
        {ESTADO_DESC[r.estado] && (
          <div
            className="flex items-start gap-2 mt-4 px-3 py-2.5 rounded-lg"
            style={{ backgroundColor: C.bg }}
          >
            <div className="flex-shrink-0 mt-0.5">{estadoBadge(r.estado)}</div>
            <p className="text-[12px]" style={{ color: C.muted }}>
              {ESTADO_DESC[r.estado]}
            </p>
          </div>
        )}
      </SectionCard>
    </div>
  )
}

function TabDocumentos() {
  return (
    <SectionCard>
      {/* Empty state */}
      <div className="text-center py-10 px-4">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
          style={{ backgroundColor: '#e8edf4' }}
        >
          <svg
            className="w-5 h-5"
            style={{ color: C.azul }}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.75}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13"
            />
          </svg>
        </div>
        <p className="font-semibold text-[14px]" style={{ color: C.marino }}>
          Sin documentos adjuntos
        </p>
        <p className="text-[12px] mt-1" style={{ color: C.muted }}>
          Los documentos de respaldo estarán disponibles próximamente.
        </p>
      </div>

      {/* Nota informativa */}
      <div
        className="mt-2 px-4 py-3 rounded-lg text-[12px]"
        style={{
          backgroundColor: C.bg,
          border: `1px solid ${C.border}`,
          borderRadius: 8,
          color: C.muted,
        }}
      >
        Para adjuntar documentos de respaldo, contáctanos por WhatsApp al{' '}
        <a
          href="https://wa.me/56982846642"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline underline-offset-2 hover:opacity-70 transition-opacity"
          style={{ color: C.azul }}
        >
          +56 9 8284 6642
        </a>
      </div>
    </SectionCard>
  )
}

/* ─── Página principal ────────────────────────────────────────── */
export default function ReembolsoDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = typeof params.id === 'string' ? params.id : (params.id as string[])[0]

  const [loading, setLoading]       = useState(true)
  const [tab, setTab]               = useState<TabId>('resumen')
  const [reembolso, setReembolso]   = useState<Reembolso | null>(null)

  useEffect(() => {
    const supabase = createClient()

    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.replace('/login'); return }

      const { data } = await supabase
        .from('reembolsos')
        .select('*, contrato:contratos(numero_poliza, nombre_producto)')
        .eq('id', id)
        .eq('user_id', user.id)
        .single()

      if (!data) {
        router.replace('/portal/reembolsos')
        return
      }

      setReembolso(data as Reembolso)
      setLoading(false)
    }

    load().catch(console.error)
  }, [id, router])

  return (
    <div className="p-5 lg:p-8 max-w-7xl">
      {/* Volver */}
      <Link
        href="/portal/reembolsos"
        className="inline-flex items-center gap-1.5 text-[13px] mb-5 hover:opacity-70 transition-opacity"
        style={{ color: C.muted }}
      >
        <svg
          className="w-3.5 h-3.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
        Volver a Reembolsos
      </Link>

      {loading || !reembolso ? (
        <LoadingSkeleton />
      ) : (
        <>
          <HeroCard r={reembolso} />
          <TabBar active={tab} onChange={setTab} />

          {tab === 'resumen'    && <TabResumen r={reembolso} />}
          {tab === 'documentos' && <TabDocumentos />}
        </>
      )}
    </div>
  )
}
