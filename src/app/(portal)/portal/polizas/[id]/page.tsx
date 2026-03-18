// Detalle de póliza — Client Component con sistema de pestañas
// URL: /portal/polizas/[id]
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
  bg:     '#f8faff',
  border: '#e5e7eb',
}

/* ─── Tipos ───────────────────────────────────────────────────── */
type TabId = 'resumen' | 'coberturas' | 'cargas' | 'pagos' | 'siniestros' | 'reembolsos' | 'documentos'

type Contrato = {
  id: string
  numero_poliza: string
  fecha_inicio: string
  fecha_termino: string
  prima_mensual_uf: number
  estado: string
  medio_pago: string | null
  nombre_produto: string | null
  nombre_plan: string | null
  plan_id: string | null
}

type CoberturaPlan = {
  id: string
  tipo_prestacion: string
  porcentaje_cobertura: number | null
  tope_uf: number | null
  descripcion: string | null
}

type Carga = {
  id: string
  tipo_carga: string
  nombre: string
  apellido: string
  rut: string
  fecha_nacimiento: string
  estado: string
}

type Pago = {
  id: string
  periodo: string
  monto_uf: number
  monto_pesos: number
  estado: string
  fecha_pago: string | null
  medio_pago: string | null
}

type Siniestro = {
  id: string
  descripcion: string
  fecha_evento: string
  valor_prestacion_uf: number | null
  estado: string
  created_at: string
}

type Reembolso = {
  id: string
  tipo_atencion: string
  beneficiario_nombre: string
  fecha_atencion: string
  monto_solicitado_reembolso: number
  monto_aprobado: number | null
  estado: string
  created_at: string
}

type Perfil = {
  nombre: string | null
  apellido: string | null
  rut: string | null
}

/* ─── Helpers de formato ──────────────────────────────────────── */
function fmt(dateStr: string, opts?: Intl.DateTimeFormatOptions) {
  const d = new Date(dateStr.length === 10 ? dateStr + 'T00:00:00' : dateStr.replace(' ', 'T'))
  return d.toLocaleDateString('es-CL', opts ?? { day: 'numeric', month: 'short', year: 'numeric' })
}

function fmtLong(dateStr: string) {
  return fmt(dateStr, { day: 'numeric', month: 'long', year: 'numeric' })
}

function fmtPeriodo(periodo: string) {
  // '2025-01' → 'Enero 2025'
  const [y, m] = periodo.split('-')
  const d = new Date(Number(y), Number(m) - 1, 1)
  return d.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })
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
    { id: 'resumen',     label: 'Resumen' },
    { id: 'coberturas',  label: 'Coberturas' },
    { id: 'cargas',      label: 'Cargas' },
    { id: 'pagos',       label: 'Pagos' },
    { id: 'siniestros',  label: 'Siniestros' },
    { id: 'reembolsos',  label: 'Reembolsos' },
    { id: 'documentos',  label: 'Documentos' },
  ]
  return (
    <div className="flex gap-0.5 overflow-x-auto pb-0.5 mb-6 border-b border-gray-100 scrollbar-none">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className="flex-shrink-0 px-3.5 py-2.5 text-[13px] font-medium transition-colors relative whitespace-nowrap"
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
    <h2 className="text-[13px] font-semibold uppercase tracking-wide mb-4" style={{ color: C.muted }}>
      {children}
    </h2>
  )
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b last:border-0" style={{ borderColor: C.border }}>
      <span className="text-[13px]" style={{ color: C.muted }}>{label}</span>
      <span className="text-[13px] font-medium text-right" style={{ color: C.marino }}>{value ?? '—'}</span>
    </div>
  )
}

function SectionCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm p-5 mb-4 ${className ?? ''}`}
      style={{ border: `1px solid ${C.border}` }}
    >
      {children}
    </div>
  )
}

function Badge({
  label, variant = 'default',
}: {
  label: string
  variant?: 'default' | 'green' | 'amber' | 'red' | 'blue' | 'gray'
}) {
  const styles: Record<string, { bg: string; color: string }> = {
    default: { bg: '#e8edf4', color: C.azul },
    green:   { bg: '#dcfce7', color: '#15803d' },
    amber:   { bg: '#fef9c3', color: '#a16207' },
    red:     { bg: '#fee2e2', color: '#b91c1c' },
    blue:    { bg: '#dbeafe', color: '#1d4ed8' },
    gray:    { bg: '#f3f4f6', color: '#6b7280' },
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

function estadoContratoBadge(estado: string) {
  const map: Record<string, { label: string; variant: 'green' | 'amber' | 'gray' }> = {
    vigente:    { label: 'Vigente',    variant: 'green' },
    suspendido: { label: 'Suspendido', variant: 'amber' },
    terminado:  { label: 'Terminado',  variant: 'gray'  },
  }
  const m = map[estado] ?? { label: estado, variant: 'gray' as const }
  return <Badge label={m.label} variant={m.variant} />
}

function estadoPagoBadge(estado: string) {
  const map: Record<string, { label: string; variant: 'green' | 'red' | 'amber' | 'gray' }> = {
    pagado:   { label: 'Pagado',   variant: 'green' },
    pendiente:{ label: 'Pendiente',variant: 'amber' },
    atrasado: { label: 'Atrasado', variant: 'red'   },
    anulado:  { label: 'Anulado',  variant: 'gray'  },
  }
  const m = map[estado] ?? { label: estado, variant: 'gray' as const }
  return <Badge label={m.label} variant={m.variant} />
}

function estadoSinBadge(estado: string) {
  const map: Record<string, { label: string; variant: 'green' | 'red' | 'amber' | 'blue' | 'gray' }> = {
    abierto:   { label: 'Abierto',   variant: 'blue'  },
    en_proceso:{ label: 'En proceso',variant: 'amber' },
    resuelto:  { label: 'Resuelto',  variant: 'green' },
    rechazado: { label: 'Rechazado', variant: 'red'   },
    cerrado:   { label: 'Cerrado',   variant: 'gray'  },
  }
  const m = map[estado] ?? { label: estado, variant: 'gray' as const }
  return <Badge label={m.label} variant={m.variant} />
}

function EmptyState({ icon, title, subtitle, action }: {
  icon: React.ReactNode
  title: string
  subtitle?: string
  action?: React.ReactNode
}) {
  return (
    <div className="text-center py-12 px-4">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ backgroundColor: '#e8edf4' }}>
        <span style={{ color: C.azul }}>{icon}</span>
      </div>
      <p className="font-semibold text-[14px]" style={{ color: C.marino }}>{title}</p>
      {subtitle && <p className="text-[12px] mt-1 mb-4" style={{ color: C.muted }}>{subtitle}</p>}
      {action}
    </div>
  )
}

function KpiCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="text-center p-4 rounded-xl" style={{ backgroundColor: C.bg }}>
      <p className="text-[11px] uppercase tracking-wide mb-1" style={{ color: C.muted }}>{label}</p>
      <p className="text-[22px] font-bold leading-tight" style={{ color: C.marino }}>{value}</p>
      {sub && <p className="text-[11px] mt-0.5" style={{ color: C.muted }}>{sub}</p>}
    </div>
  )
}

function LinkBtn({ href, children, variant = 'primary' }: {
  href: string
  children: React.ReactNode
  variant?: 'primary' | 'outline'
}) {
  if (variant === 'outline') {
    return (
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 text-[13px] font-semibold px-4 py-2 rounded-xl border transition-colors hover:bg-gray-50"
        style={{ color: C.marino, borderColor: C.border }}
      >
        {children}
      </Link>
    )
  }
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-[13px] font-semibold px-4 py-2 rounded-xl text-white hover:opacity-90 transition-opacity"
      style={{ backgroundColor: C.verde }}
    >
      {children}
    </Link>
  )
}

const PlusIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
)

/* ─── Tabs content ────────────────────────────────────────────── */

function TabResumen({ c, perfil }: { c: Contrato; perfil: Perfil | null }) {
  const nombre = c.nombre_produto ?? 'Seguro CLC'
  const plan   = c.nombre_plan   ?? '—'
  return (
    <div>
      <SectionCard>
        <SectionTitle>Contrato</SectionTitle>
        <InfoRow label="Nº Póliza"       value={c.numero_poliza} />
        <InfoRow label="Producto"         value={nombre} />
        <InfoRow label="Plan"             value={plan} />
        <InfoRow label="Estado"           value={estadoContratoBadge(c.estado)} />
        <InfoRow label="Prima mensual"    value={
          <span>
            {c.prima_mensual_uf} UF
            <span className="text-[11px] ml-1" style={{ color: C.muted }}>
              ({formatPesos(ufAPesos(c.prima_mensual_uf))})
            </span>
          </span>
        } />
        <InfoRow label="Fecha inicio"     value={fmtLong(c.fecha_inicio)} />
        <InfoRow label="Fecha término"    value={fmtLong(c.fecha_termino)} />
        {c.medio_pago && (
          <InfoRow label="Medio de pago" value={c.medio_pago.toUpperCase()} />
        )}
      </SectionCard>

      {perfil && (
        <SectionCard>
          <SectionTitle>Titular</SectionTitle>
          {(perfil.nombre || perfil.apellido) && (
            <InfoRow label="Nombre" value={`${perfil.nombre ?? ''} ${perfil.apellido ?? ''}`.trim()} />
          )}
          {perfil.rut && <InfoRow label="RUT" value={perfil.rut} />}
        </SectionCard>
      )}

      <div className="flex flex-wrap gap-3 mt-2">
        <LinkBtn href="/portal/siniestros/nuevo">
          <PlusIcon /> Denunciar Siniestro
        </LinkBtn>
        <LinkBtn href="/portal/reembolsos/nuevo">
          <PlusIcon /> Solicitar Reembolso
        </LinkBtn>
        <a
          href="https://www.clinicalascondes.cl/agenda"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold px-4 py-2 rounded-xl border transition-colors hover:bg-gray-50"
          style={{ color: C.marino, borderColor: C.border }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
          Agendar en CLC
        </a>
      </div>
    </div>
  )
}

function TabCoberturas({ coberturas }: { coberturas: CoberturaPlan[] }) {
  if (coberturas.length === 0) {
    return (
      <SectionCard>
        <EmptyState
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.955 11.955 0 003 10c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>}
          title="Sin coberturas registradas"
          subtitle="Las coberturas se cargan desde el plan contratado."
        />
      </SectionCard>
    )
  }
  return (
    <SectionCard>
      <SectionTitle>Coberturas del plan</SectionTitle>
      <div className="overflow-x-auto -mx-1">
        <table className="w-full text-[13px]">
          <thead>
            <tr style={{ backgroundColor: C.bg }}>
              <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.muted }}>Prestación</th>
              <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.muted }}>% Cobertura</th>
              <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.muted }}>Tope UF</th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: C.border }}>
            {coberturas.map((cob) => (
              <tr key={cob.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-3 py-3">
                  <p className="font-medium" style={{ color: C.marino }}>{cob.tipo_prestacion}</p>
                  {cob.descripcion && (
                    <p className="text-[11px] mt-0.5" style={{ color: C.muted }}>{cob.descripcion}</p>
                  )}
                </td>
                <td className="px-3 py-3">
                  {cob.porcentaje_cobertura != null ? (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-gray-100 max-w-[64px]">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${cob.porcentaje_cobertura}%`, backgroundColor: C.verde }}
                        />
                      </div>
                      <span className="font-semibold" style={{ color: C.marino }}>
                        {cob.porcentaje_cobertura}%
                      </span>
                    </div>
                  ) : (
                    <span style={{ color: C.muted }}>—</span>
                  )}
                </td>
                <td className="px-3 py-3 font-medium" style={{ color: C.azul }}>
                  {cob.tope_uf != null ? `${cob.tope_uf.toLocaleString('es-CL')} UF` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  )
}

function TabCargas({ cargas, contratoId }: { cargas: Carga[]; contratoId: string }) {
  const TIPO: Record<string, string> = { conyuge: 'Cónyuge', hijo: 'Hijo/a' }
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-[13px]" style={{ color: C.muted }}>
          {cargas.length} {cargas.length === 1 ? 'carga aprobada' : 'cargas aprobadas'}
        </p>
        <LinkBtn href="/portal/cargas/nueva">
          <PlusIcon /> Agregar carga
        </LinkBtn>
      </div>

      {cargas.length === 0 ? (
        <SectionCard>
          <EmptyState
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>}
            title="Sin cargas en esta póliza"
            subtitle="Puedes incluir a tu cónyuge e hijos."
            action={<LinkBtn href="/portal/cargas/nueva"><PlusIcon /> Agregar primera carga</LinkBtn>}
          />
        </SectionCard>
      ) : (
        <div className="space-y-3">
          {cargas.map((cr) => (
            <SectionCard key={cr.id} className="mb-0">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <p className="font-semibold text-[14px]" style={{ color: C.marino }}>
                      {cr.nombre} {cr.apellido}
                    </p>
                    <Badge label={TIPO[cr.tipo_carga] ?? cr.tipo_carga} />
                  </div>
                  <div className="flex flex-wrap gap-x-4 text-[12px]" style={{ color: C.muted }}>
                    <span>RUT: {cr.rut}</span>
                    <span>Nacimiento: {fmt(cr.fecha_nacimiento)}</span>
                  </div>
                </div>
                <Badge label="Aprobada" variant="green" />
              </div>
            </SectionCard>
          ))}
        </div>
      )}
    </div>
  )
}

function TabPagos({ pagos }: { pagos: Pago[] }) {
  const totalPagado = pagos
    .filter((p) => p.estado === 'pagado')
    .reduce((s, p) => s + p.monto_uf, 0)

  return (
    <div>
      {pagos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          <KpiCard label="Total pagado" value={`${totalPagado.toFixed(2)} UF`} sub={formatPesos(ufAPesos(totalPagado))} />
          <KpiCard label="Cuotas" value={String(pagos.length)} sub={`${pagos.filter(p => p.estado === 'pagado').length} pagadas`} />
        </div>
      )}

      {pagos.length === 0 ? (
        <SectionCard>
          <EmptyState
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" /></svg>}
            title="Sin pagos registrados"
            subtitle="El historial de primas aparecerá aquí."
          />
        </SectionCard>
      ) : (
        <SectionCard>
          <SectionTitle>Historial de primas</SectionTitle>
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-[13px]">
              <thead>
                <tr style={{ backgroundColor: C.bg }}>
                  <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.muted }}>Período</th>
                  <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.muted }}>Monto</th>
                  <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.muted }}>Fecha pago</th>
                  <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.muted }}>Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: C.border }}>
                {pagos.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 font-medium capitalize" style={{ color: C.marino }}>
                      {fmtPeriodo(p.periodo)}
                    </td>
                    <td className="px-3 py-3">
                      <span className="font-semibold" style={{ color: C.marino }}>{p.monto_uf} UF</span>
                      <span className="block text-[11px]" style={{ color: C.muted }}>{formatPesos(ufAPesos(p.monto_uf))}</span>
                    </td>
                    <td className="px-3 py-3" style={{ color: C.muted }}>
                      {p.fecha_pago ? fmt(p.fecha_pago) : '—'}
                    </td>
                    <td className="px-3 py-3">{estadoPagoBadge(p.estado)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  )
}

function TabSiniestros({ siniestros, contratoId }: { siniestros: Siniestro[]; contratoId: string }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-[13px]" style={{ color: C.muted }}>
          {siniestros.length} {siniestros.length === 1 ? 'siniestro' : 'siniestros'}
        </p>
        <LinkBtn href="/portal/siniestros/nuevo">
          <PlusIcon /> Denunciar
        </LinkBtn>
      </div>

      {siniestros.length === 0 ? (
        <SectionCard>
          <EmptyState
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>}
            title="Sin siniestros"
            subtitle="No hay siniestros denunciados para esta póliza."
            action={<LinkBtn href="/portal/siniestros/nuevo"><PlusIcon /> Denunciar siniestro</LinkBtn>}
          />
        </SectionCard>
      ) : (
        <div className="space-y-3">
          {siniestros.map((s) => (
            <SectionCard key={s.id} className="mb-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[14px] truncate" style={{ color: C.marino }}>{s.descripcion}</p>
                  <div className="flex flex-wrap gap-x-4 mt-1 text-[12px]" style={{ color: C.muted }}>
                    <span>Evento: {fmt(s.fecha_evento)}</span>
                    {s.valor_prestacion_uf != null && (
                      <span>Prestación: {s.valor_prestacion_uf} UF</span>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0">{estadoSinBadge(s.estado)}</div>
              </div>
            </SectionCard>
          ))}
        </div>
      )}
    </div>
  )
}

function TabReembolsos({ reembolsos }: { reembolsos: Reembolso[] }) {
  const TIPO: Record<string, string> = {
    urgencia: 'Urgencia', consulta: 'Consulta', examen: 'Examen',
    hospitalizacion: 'Hospitalización', cirugia: 'Cirugía', otro: 'Otro',
  }

  const totalSolicitado = reembolsos.reduce((s, r) => s + r.monto_solicitado_reembolso, 0)
  const totalAprobado   = reembolsos.reduce((s, r) => s + (r.monto_aprobado ?? 0), 0)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-[13px]" style={{ color: C.muted }}>
          {reembolsos.length} {reembolsos.length === 1 ? 'solicitud' : 'solicitudes'}
        </p>
        <LinkBtn href="/portal/reembolsos/nuevo">
          <PlusIcon /> Solicitar
        </LinkBtn>
      </div>

      {reembolsos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          <KpiCard label="Solicitado" value={`$${totalSolicitado.toLocaleString('es-CL')}`} />
          <KpiCard label="Aprobado"   value={`$${totalAprobado.toLocaleString('es-CL')}`} />
        </div>
      )}

      {reembolsos.length === 0 ? (
        <SectionCard>
          <EmptyState
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M9 14.25l6-6m4.5-3.493V21.75l-3.75-1.5-3.75 1.5-3.75-1.5-3.75 1.5V4.757c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0c1.1.128 1.907 1.077 1.907 2.185z" /></svg>}
            title="Sin reembolsos"
            subtitle="Solicita el reembolso de tus prestaciones médicas."
            action={<LinkBtn href="/portal/reembolsos/nuevo"><PlusIcon /> Solicitar reembolso</LinkBtn>}
          />
        </SectionCard>
      ) : (
        <div className="space-y-3">
          {reembolsos.map((r) => (
            <SectionCard key={r.id} className="mb-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <p className="font-medium text-[14px]" style={{ color: C.marino }}>
                      {TIPO[r.tipo_atencion] ?? r.tipo_atencion}
                    </p>
                    <span className="text-[12px]" style={{ color: C.muted }}>
                      {r.beneficiario_nombre}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 text-[12px]" style={{ color: C.muted }}>
                    <span>Atención: {fmt(r.fecha_atencion)}</span>
                    <span>Solicitado: ${r.monto_solicitado_reembolso.toLocaleString('es-CL')}</span>
                    {r.monto_aprobado != null && (
                      <span style={{ color: '#15803d' }}>Aprobado: ${r.monto_aprobado.toLocaleString('es-CL')}</span>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0">{estadoSinBadge(r.estado)}</div>
              </div>
            </SectionCard>
          ))}
        </div>
      )}
    </div>
  )
}

function TabDocumentos({ contratoId, numeroPoliza }: { contratoId: string; numeroPoliza: string }) {
  return (
    <SectionCard>
      <SectionTitle>Documentos disponibles</SectionTitle>
      <div className="space-y-2">
        {[
          { label: 'Póliza de seguro', desc: 'Documento oficial del contrato', href: `/api/certificados/${contratoId}` },
          { label: 'Condiciones generales', desc: 'Términos y condiciones de cobertura', href: '/seguros' },
        ].map((doc) => (
          <a
            key={doc.label}
            href={doc.href}
            className="flex items-center gap-4 p-3.5 rounded-xl border transition-colors hover:bg-gray-50 group"
            style={{ borderColor: C.border }}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#e8edf4' }}>
              <svg className="w-4.5 h-4.5" style={{ color: C.azul }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-[13px]" style={{ color: C.marino }}>{doc.label}</p>
              <p className="text-[11px]" style={{ color: C.muted }}>{doc.desc}</p>
            </div>
            <svg className="w-4 h-4 flex-shrink-0" style={{ color: C.muted }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
            </svg>
          </a>
        ))}
      </div>
    </SectionCard>
  )
}

/* ─── Hero card ───────────────────────────────────────────────── */
function HeroCard({ c }: { c: Contrato }) {
  const nombre = c.nombre_produto ?? 'Seguro CLC'
  const plan   = c.nombre_plan   ?? '—'
  return (
    <div
      className="rounded-2xl p-5 mb-5 flex items-start justify-between gap-4 flex-wrap"
      style={{ background: `linear-gradient(135deg, ${C.marino} 0%, ${C.azul} 100%)` }}
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-white/60 mb-1">Póliza Nº {c.numero_poliza}</p>
        <h1 className="text-[20px] font-bold text-white leading-tight">{nombre}</h1>
        <p className="text-[13px] text-white/70 mt-0.5">Plan {plan}</p>
      </div>
      <div className="text-right">
        {estadoContratoBadge(c.estado)}
        <p className="text-[20px] font-bold text-white mt-2">{c.prima_mensual_uf} UF</p>
        <p className="text-[11px] text-white/60">prima mensual</p>
      </div>
    </div>
  )
}

/* ─── Página principal ────────────────────────────────────────── */
export default function PolizaDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = typeof params.id === 'string' ? params.id : (params.id as string[])[0]

  const [loading, setLoading]       = useState(true)
  const [tab, setTab]               = useState<TabId>('resumen')
  const [contrato, setContrato]     = useState<Contrato | null>(null)
  const [coberturas, setCoberturas] = useState<CoberturaPlan[]>([])
  const [cargas, setCargas]         = useState<Carga[]>([])
  const [pagos, setPagos]           = useState<Pago[]>([])
  const [siniestros, setSiniestros] = useState<Siniestro[]>([])
  const [reembolsos, setReembolsos] = useState<Reembolso[]>([])
  const [perfil, setPerfil]         = useState<Perfil | null>(null)

  useEffect(() => {
    const supabase = createClient()

    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.replace('/login'); return }

      const { data: cData } = await supabase
        .from('contratos')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single()

      if (!cData) { router.replace('/portal/polizas'); return }

      const c = cData as Contrato
      setContrato(c)

      const planId = c.plan_id

      const [cobRes, carRes, pagRes, sinRes, remRes, perRes] = await Promise.all([
        planId
          ? supabase
              .from('coberturas_plan')
              .select('id, tipo_prestacion, porcentaje_cobertura, tope_uf, descripcion')
              .eq('plan_id', planId)
              .order('tipo_prestacion', { ascending: true })
          : Promise.resolve({ data: [] as CoberturaPlan[], error: null }),
        supabase
          .from('solicitudes_carga')
          .select('id, tipo_carga, nombre, apellido, rut, fecha_nacimiento, estado')
          .eq('contrato_id', id)
          .eq('user_id', user.id)
          .eq('estado', 'aprobada'),
        supabase
          .from('pagos_prima')
          .select('id, periodo, monto_uf, monto_pesos, estado, fecha_pago, medio_pago')
          .eq('contrato_id', id)
          .order('fecha_pago', { ascending: false }),
        supabase
          .from('siniestros')
          .select('id, descripcion, fecha_evento, valor_prestacion_uf, estado, created_at')
          .eq('contrato_id', id)
          .order('created_at', { ascending: false }),
        supabase
          .from('reembolsos')
          .select('id, tipo_atencion, beneficiario_nombre, fecha_atencion, monto_solicitado_reembolso, monto_aprobado, estado, created_at')
          .eq('contrato_id', id)
          .order('created_at', { ascending: false }),
        supabase
          .from('perfiles')
          .select('nombre, apellido, rut')
          .eq('id', user.id)
          .single(),
      ])

      setCoberturas((cobRes.data ?? []) as CoberturaPlan[])
      setCargas((carRes.data ?? []) as Carga[])
      setPagos((pagRes.data ?? []) as Pago[])
      setSiniestros((sinRes.data ?? []) as Siniestro[])
      setReembolsos((remRes.data ?? []) as Reembolso[])
      setPerfil((perRes.data as Perfil | null) ?? null)
      setLoading(false)
    }

    load().catch(console.error)
  }, [id, router])

  return (
    <div className="p-5 lg:p-8 max-w-7xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[12px] mb-5" style={{ color: C.muted }}>
        <Link href="/portal/polizas" className="hover:underline">Mis Pólizas</Link>
        <span>›</span>
        <span className="font-medium" style={{ color: C.marino }}>
          {contrato ? `Póliza ${contrato.numero_poliza}` : 'Detalle'}
        </span>
      </nav>

      {loading || !contrato ? (
        <LoadingSkeleton />
      ) : (
        <>
          <HeroCard c={contrato} />
          <TabBar active={tab} onChange={setTab} />

          {tab === 'resumen'    && <TabResumen c={contrato} perfil={perfil} />}
          {tab === 'coberturas' && <TabCoberturas coberturas={coberturas} />}
          {tab === 'cargas'     && <TabCargas cargas={cargas} contratoId={id} />}
          {tab === 'pagos'      && <TabPagos pagos={pagos} />}
          {tab === 'siniestros' && <TabSiniestros siniestros={siniestros} contratoId={id} />}
          {tab === 'reembolsos' && <TabReembolsos reembolsos={reembolsos} />}
          {tab === 'documentos' && <TabDocumentos contratoId={id} numeroPoliza={contrato.numero_poliza} />}
        </>
      )}
    </div>
  )
}
