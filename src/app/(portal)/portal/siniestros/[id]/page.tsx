// Detalle de siniestro individual — Client Component con pestañas
// URL: /portal/siniestros/[id]
'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ufAPesos, formatPesos } from '@/constants/uf'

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
type TabId = 'resumen' | 'timeline' | 'resultado'

type Siniestro = {
  id: string
  descripcion: string
  tipo_atencion: string
  fecha_evento: string
  created_at: string
  estado: string
  observaciones: string | null
  valor_prestacion_uf: number | null
  monto_aprobado: number | null
  contrato_id: string | null
  user_id: string
  contrato: {
    numero_poliza: string
    nombre_producto: string | null
  } | null
}

type SiniestroEvento = {
  id: string
  siniestro_id: string
  user_id: string
  estado: string
  descripcion: string
  created_at: string
}

/* ─── Helpers de formato ──────────────────────────────────────── */
function fmt(dateStr: string, opts?: Intl.DateTimeFormatOptions) {
  const d = new Date(
    dateStr.length === 10
      ? dateStr + 'T00:00:00'
      : dateStr.replace(' ', 'T')
  )
  return d.toLocaleDateString('es-CL', opts ?? { day: 'numeric', month: 'short', year: 'numeric' })
}

function fmtLong(dateStr: string) {
  return fmt(dateStr, { day: 'numeric', month: 'long', year: 'numeric' })
}

function fmtHora(dateStr: string) {
  const d = new Date(dateStr.replace(' ', 'T'))
  return d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
}

function truncar(str: string, max: number) {
  return str.length > max ? str.slice(0, max) + '…' : str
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

function TabBar({
  active,
  onChange,
  eventCount,
}: {
  active: TabId
  onChange: (t: TabId) => void
  eventCount: number
}) {
  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: 'resumen',   label: 'Resumen' },
    { id: 'timeline',  label: 'Línea de tiempo', count: eventCount },
    { id: 'resultado', label: 'Resultado' },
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
          className="flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] font-medium transition-colors relative whitespace-nowrap"
          style={{
            color: active === t.id ? C.marino : C.muted,
            borderBottom: active === t.id ? `2px solid ${C.azul}` : '2px solid transparent',
            marginBottom: -1,
          }}
        >
          {t.label}
          {t.count !== undefined && t.count > 0 && (
            <span
              className="inline-flex items-center justify-center text-[10px] font-bold w-4 h-4 rounded-full"
              style={{
                backgroundColor: active === t.id ? C.azul : '#e5e7eb',
                color: active === t.id ? '#fff' : C.muted,
              }}
            >
              {t.count}
            </span>
          )}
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

// ElegantTable / ElegantRow / ElegantCell — tabla de datos tabulares
function ElegantTable({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto -mx-1">
      <table className="w-full text-[13px]">
        <thead>
          <tr style={{ backgroundColor: C.bg }}>
            {headers.map((h) => (
              <th
                key={h}
                className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide"
                style={{ color: C.muted }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y" style={{ borderColor: C.border }}>
          {children}
        </tbody>
      </table>
    </div>
  )
}

function ElegantRow({ children }: { children: React.ReactNode }) {
  return (
    <tr className="hover:bg-gray-50 transition-colors">{children}</tr>
  )
}

function ElegantCell({
  children,
  muted,
}: {
  children: React.ReactNode
  muted?: boolean
}) {
  return (
    <td
      className="px-3 py-3"
      style={{ color: muted ? C.muted : C.marino }}
    >
      {children}
    </td>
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
    abierto:    { label: 'Abierto',     variant: 'blue'  },
    ingresado:  { label: 'Ingresado',   variant: 'blue'  },
    en_revision:{ label: 'En revisión', variant: 'amber' },
    en_proceso: { label: 'En proceso',  variant: 'amber' },
    pagado:     { label: 'Liquidado',   variant: 'green' },
    resuelto:   { label: 'Resuelto',    variant: 'green' },
    rechazado:  { label: 'Rechazado',   variant: 'red'   },
    cerrado:    { label: 'Cerrado',     variant: 'gray'  },
  }
  const m = map[estado] ?? { label: estado, variant: 'gray' as const }
  return <Badge label={m.label} variant={m.variant} />
}

function EmptyState({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode
  title: string
  subtitle?: string
}) {
  return (
    <div className="text-center py-12 px-4">
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
        style={{ backgroundColor: '#e8edf4' }}
      >
        <span style={{ color: C.azul }}>{icon}</span>
      </div>
      <p className="font-semibold text-[14px]" style={{ color: C.marino }}>
        {title}
      </p>
      {subtitle && (
        <p className="text-[12px] mt-1" style={{ color: C.muted }}>
          {subtitle}
        </p>
      )}
    </div>
  )
}

/* ─── Colores de dot según estado del evento ─────────────────── */
const DOT_COLOR: Record<string, string> = {
  ingresado:   C.azul,
  en_revision: '#f59e0b',
  pagado:      '#22c55e',
  rechazado:   '#ef4444',
}
function dotColor(estado: string) {
  return DOT_COLOR[estado] ?? C.muted
}

/* ─── Tabs ────────────────────────────────────────────────────── */

function TabResumen({ s }: { s: Siniestro }) {
  const TIPO: Record<string, string> = {
    urgencia:        'Urgencia',
    consulta:        'Consulta',
    examen:          'Examen',
    hospitalizacion: 'Hospitalización',
    cirugia:         'Cirugía',
    otro:            'Otro',
  }

  const hayMontos =
    s.valor_prestacion_uf != null && s.monto_aprobado != null

  const pct = hayMontos
    ? Math.min(
        (s.monto_aprobado! / s.valor_prestacion_uf!) * 100,
        100
      )
    : 0

  return (
    <div
      className="grid gap-4"
      style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}
    >
      {/* Datos del siniestro */}
      <SectionCard>
        <SectionTitle>Datos del siniestro</SectionTitle>
        <InfoRow label="Fecha del evento"  value={fmtLong(s.fecha_evento)} />
        <InfoRow label="Fecha de ingreso"  value={fmtLong(s.created_at)} />
        <InfoRow
          label="Póliza vinculada"
          value={
            s.contrato_id ? (
              <Link
                href={`/portal/polizas/${s.contrato_id}`}
                className="underline underline-offset-2 hover:opacity-70 transition-opacity"
                style={{ color: C.azul }}
              >
                {s.contrato?.numero_poliza ?? '—'}
              </Link>
            ) : (
              s.contrato?.numero_poliza ?? '—'
            )
          }
        />
        <InfoRow
          label="Tipo de atención"
          value={TIPO[s.tipo_atencion] ?? s.tipo_atencion}
        />
      </SectionCard>

      {/* Montos */}
      <SectionCard>
        <SectionTitle>Montos</SectionTitle>
        <InfoRow
          label="Valor prestación"
          value={
            s.valor_prestacion_uf != null ? (
              <span>
                {s.valor_prestacion_uf} UF
                <span className="block text-[11px]" style={{ color: C.muted }}>
                  {formatPesos(ufAPesos(s.valor_prestacion_uf))}
                </span>
              </span>
            ) : null
          }
        />
        <InfoRow
          label="Monto aprobado"
          value={
            s.monto_aprobado != null ? (
              <span style={{ color: '#16a34a' }}>
                {s.monto_aprobado} UF
                <span className="block text-[11px]" style={{ color: C.muted }}>
                  {formatPesos(ufAPesos(s.monto_aprobado))}
                </span>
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
                style={{ width: `${pct}%`, backgroundColor: '#22c55e' }}
              />
            </div>
            <p className="text-[11px] mt-1 text-right" style={{ color: C.muted }}>
              {pct.toFixed(0)}% aprobado
            </p>
          </div>
        )}

        {/* Badge resultado */}
        <div className="mt-4">
          {s.estado === 'pagado' && (
            <Badge
              label="Liquidado ✓"
              variant="green"
            />
          )}
          {s.estado === 'rechazado' && (
            <Badge label="Rechazado" variant="red" />
          )}
          {(s.estado === 'en_revision' || s.estado === 'en_proceso') && (
            <Badge label="En revisión" variant="amber" />
          )}
        </div>
      </SectionCard>

      {/* Descripción y observaciones — ancho completo */}
      <SectionCard className="col-span-full" style={{ gridColumn: '1 / -1' }}>
        <SectionTitle>Descripción y observaciones</SectionTitle>
        <p className="text-[13px] leading-relaxed" style={{ color: C.marino }}>
          {s.descripcion}
        </p>
        {s.observaciones && (
          <>
            <hr className="my-4" style={{ borderColor: C.border }} />
            <p className="text-[13px] leading-relaxed" style={{ color: C.muted }}>
              {s.observaciones}
            </p>
          </>
        )}
      </SectionCard>
    </div>
  )
}

function TabTimeline({ eventos }: { eventos: SiniestroEvento[] }) {
  if (eventos.length === 0) {
    return (
      <SectionCard>
        <EmptyState
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          title="Sin eventos registrados"
          subtitle="Los cambios de estado del siniestro aparecerán aquí."
        />
      </SectionCard>
    )
  }

  return (
    <SectionCard>
      <SectionTitle>Historial de eventos</SectionTitle>
      <div className="relative flex flex-col">
        {/* Línea vertical */}
        <div
          className="absolute top-2 bottom-2 left-[7px] w-px"
          style={{ backgroundColor: C.border }}
        />

        {eventos.map((ev, idx) => (
          <div key={ev.id} className="flex gap-4 pb-6 last:pb-0 relative">
            {/* Dot */}
            <div
              className="relative z-10 flex-shrink-0 w-3.5 h-3.5 rounded-full border-2 border-white mt-0.5"
              style={{ backgroundColor: dotColor(ev.estado) }}
            />
            {/* Contenido */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-[12px]" style={{ color: C.muted }}>
                  {fmt(ev.created_at)} · {fmtHora(ev.created_at)}
                </span>
                {estadoBadge(ev.estado)}
              </div>
              <p className="text-[13px]" style={{ color: C.marino }}>
                {ev.descripcion}
              </p>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

function TabResultado({ s }: { s: Siniestro }) {
  const iconCircle = (
    color: string,
    bg: string,
    icon: React.ReactNode
  ) => (
    <div
      className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
      style={{ backgroundColor: bg }}
    >
      <span style={{ color }}>{icon}</span>
    </div>
  )

  if (s.estado === 'pagado' || s.estado === 'resuelto') {
    return (
      <SectionCard>
        <div className="text-center py-6 px-4">
          {iconCircle(
            '#16a34a',
            'rgba(34,197,94,0.1)',
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          )}
          <h2 className="text-[18px] font-bold mb-2" style={{ color: C.marino }}>
            Siniestro Liquidado
          </h2>
          {s.monto_aprobado != null && (
            <p className="text-[24px] font-bold mb-1" style={{ color: '#16a34a' }}>
              {s.monto_aprobado} UF
            </p>
          )}
          <p className="text-[13px]" style={{ color: C.muted }}>
            El monto aprobado fue depositado en la cuenta registrada.
          </p>
        </div>
      </SectionCard>
    )
  }

  if (s.estado === 'en_revision' || s.estado === 'en_proceso' || s.estado === 'abierto' || s.estado === 'ingresado') {
    return (
      <SectionCard>
        <div className="text-center py-6 px-4">
          {iconCircle(
            '#d97706',
            'rgba(245,158,11,0.1)',
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          <h2 className="text-[18px] font-bold mb-2" style={{ color: C.marino }}>
            En revisión
          </h2>
          <p className="text-[13px] max-w-xs mx-auto" style={{ color: C.muted }}>
            Tu siniestro está siendo procesado por nuestro equipo.
            Recibirás una notificación cuando haya una resolución.
          </p>
        </div>
      </SectionCard>
    )
  }

  if (s.estado === 'rechazado') {
    return (
      <SectionCard>
        <div className="text-center py-6 px-4">
          {iconCircle(
            '#dc2626',
            'rgba(239,68,68,0.1)',
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
          <h2 className="text-[18px] font-bold mb-2" style={{ color: '#dc2626' }}>
            Solicitud Rechazada
          </h2>
          {s.observaciones && (
            <p
              className="text-[13px] mb-3 max-w-xs mx-auto px-4 py-2 rounded-lg"
              style={{ backgroundColor: C.bg, color: C.marino }}
            >
              {s.observaciones}
            </p>
          )}
          <p className="text-[13px] mb-4" style={{ color: C.muted }}>
            Si tienes dudas, contáctanos por WhatsApp.
          </p>
          <a
            href="https://wa.me/56982846642"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[13px] font-semibold px-4 py-2 rounded-xl text-white hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#22c55e' }}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.554 4.117 1.523 5.848L.057 23.516a.75.75 0 00.918.931l5.85-1.527A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22a9.95 9.95 0 01-5.085-1.39l-.364-.214-3.774.985.998-3.676-.234-.376A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
            </svg>
            Contactar por WhatsApp
          </a>
        </div>
      </SectionCard>
    )
  }

  // Estado desconocido
  return (
    <SectionCard>
      <EmptyState
        icon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
          </svg>
        }
        title="Estado desconocido"
        subtitle="No hay información de resultado disponible."
      />
    </SectionCard>
  )
}

/* ─── Hero Card ───────────────────────────────────────────────── */
function HeroCard({ s }: { s: Siniestro }) {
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
        <div className="flex items-center gap-2 flex-wrap mb-2">
          {estadoBadge(s.estado)}
          <Badge label={TIPO[s.tipo_atencion] ?? s.tipo_atencion} />
        </div>
        <h1
          className="text-[20px] font-bold leading-snug truncate"
          style={{ color: C.marino }}
          title={s.descripcion}
        >
          {truncar(s.descripcion, 80)}
        </h1>
        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          {s.contrato_id ? (
            <Link
              href={`/portal/polizas/${s.contrato_id}`}
              className="text-[12px] underline underline-offset-2 hover:opacity-70 transition-opacity"
              style={{ color: C.azul }}
            >
              Póliza {s.contrato?.numero_poliza ?? '—'}
            </Link>
          ) : (
            <span className="text-[12px]" style={{ color: C.muted }}>
              Póliza {s.contrato?.numero_poliza ?? '—'}
            </span>
          )}
          <span className="text-[12px]" style={{ color: C.muted }}>
            Evento: {fmtLong(s.fecha_evento)}
          </span>
        </div>
      </div>

      {/* Derecha — card de montos */}
      {s.valor_prestacion_uf != null && (
        <div
          className="flex-shrink-0 rounded-xl px-4 py-3 text-center min-w-[120px]"
          style={{ backgroundColor: '#fff', border: `1px solid ${C.border}` }}
        >
          <p
            className="text-[11px] font-semibold uppercase tracking-wide mb-1"
            style={{ color: C.muted }}
          >
            Valor prestación
          </p>
          <p className="text-[24px] font-bold leading-none" style={{ color: C.marino }}>
            {s.valor_prestacion_uf}
          </p>
          <p className="text-[11px] mt-0.5" style={{ color: C.muted }}>UF</p>

          {s.monto_aprobado != null && (
            <div className="mt-2 pt-2" style={{ borderTop: `1px solid ${C.border}` }}>
              <p className="text-[10px] uppercase tracking-wide" style={{ color: C.muted }}>
                Aprobado
              </p>
              <p className="text-[14px] font-bold" style={{ color: '#16a34a' }}>
                {s.monto_aprobado} UF
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ─── Página principal ────────────────────────────────────────── */
export default function SiniestroDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = typeof params.id === 'string' ? params.id : (params.id as string[])[0]

  const [loading, setLoading]       = useState(true)
  const [tab, setTab]               = useState<TabId>('resumen')
  const [siniestro, setSiniestro]   = useState<Siniestro | null>(null)
  const [eventos, setEventos]       = useState<SiniestroEvento[]>([])

  useEffect(() => {
    const supabase = createClient()

    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.replace('/login'); return }

      const [siniestroRes, eventosRes] = await Promise.all([
        supabase
          .from('siniestros')
          .select('*, contrato:contratos(numero_poliza, nombre_producto)')
          .eq('id', id)
          .eq('user_id', user.id)
          .single(),
        supabase
          .from('siniestro_eventos')
          .select('*')
          .eq('siniestro_id', id)
          .eq('user_id', user.id)
          .order('created_at', { ascending: true }),
      ])

      if (!siniestroRes.data) {
        router.replace('/portal/siniestros')
        return
      }

      setSiniestro(siniestroRes.data as Siniestro)
      setEventos((eventosRes.data ?? []) as SiniestroEvento[])
      setLoading(false)
    }

    load().catch(console.error)
  }, [id, router])

  return (
    <div className="p-5 lg:p-8 max-w-7xl">
      {/* Volver */}
      <Link
        href="/portal/siniestros"
        className="inline-flex items-center gap-1.5 text-[13px] mb-5 hover:opacity-70 transition-opacity"
        style={{ color: C.muted }}
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
        Volver a Siniestros
      </Link>

      {loading || !siniestro ? (
        <LoadingSkeleton />
      ) : (
        <>
          <HeroCard s={siniestro} />
          <TabBar active={tab} onChange={setTab} eventCount={eventos.length} />

          {tab === 'resumen'   && <TabResumen s={siniestro} />}
          {tab === 'timeline'  && <TabTimeline eventos={eventos} />}
          {tab === 'resultado' && <TabResultado s={siniestro} />}
        </>
      )}
    </div>
  )
}
