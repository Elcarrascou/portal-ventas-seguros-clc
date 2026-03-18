// Historial de pagos de prima con KPIs y filtros
// URL: /portal/pagos
'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ufAPesos, formatPesos, VALOR_UF_HOY } from '@/constants/uf'
import PagosAcordeon from '@/components/portal/pagos-acordeon'

/* ─── Tipos ───────────────────────────────────────────────────── */
type PagoFlat = {
  id: string
  periodo: string
  monto_uf: number
  monto_pesos: number
  estado: string
  fecha_pago: string | null
  metodo_pago: string | null
  numero_poliza: string
  producto_nombre: string
}

/* ─── Helper ──────────────────────────────────────────────────── */
function formatPeriodo(periodo: string) {
  const [anio, mes] = periodo.split('-')
  const d = new Date(parseInt(anio), parseInt(mes) - 1, 1)
  return d.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })
}

/* ─── KPI Card ────────────────────────────────────────────────── */
function KpiCard({
  label,
  value,
  sub,
  highlight,
}: {
  label: string
  value: React.ReactNode
  sub?: React.ReactNode
  highlight?: boolean
}) {
  return (
    <div
      className="bg-white rounded-2xl p-4 shadow-sm"
      style={{ border: '1px solid #e5e7eb' }}
    >
      <p
        className="text-[11px] font-semibold uppercase tracking-wide mb-1.5"
        style={{ color: '#8896a7' }}
      >
        {label}
      </p>
      <div
        className="text-[22px] font-bold leading-none"
        style={{ color: highlight ? '#22c55e' : '#1b365d' }}
      >
        {value}
      </div>
      {sub && (
        <div className="text-[11px] mt-1" style={{ color: '#8896a7' }}>
          {sub}
        </div>
      )}
    </div>
  )
}

/* ─── Página ──────────────────────────────────────────────────── */
export default function PagosPage() {
  const router = useRouter()
  const [loading, setLoading]         = useState(true)
  const [pagos, setPagos]             = useState<PagoFlat[]>([])
  const [filtroAnio, setFiltroAnio]   = useState<string>('todos')
  const [filtroEstado, setFiltroEstado] = useState<string>('todos')

  useEffect(() => {
    const supabase = createClient()

    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.replace('/login'); return }

      const { data } = await supabase
        .from('pagos_prima')
        .select('*, contrato:contratos(numero_poliza, nombre_producto)')
        .eq('user_id', user.id)
        .order('fecha_pago', { ascending: false })

      type RawPago = {
        id: string
        periodo: string
        monto_uf: number
        monto_pesos: number
        estado: string
        fecha_pago: string | null
        metodo_pago: string | null
        contrato_id: string | null
        contrato: { numero_poliza: string; nombre_producto: string | null } | null
      }

      const raw = (data ?? []) as RawPago[]

      setPagos(raw.map((p) => ({
        id:              p.id,
        periodo:         p.periodo,
        monto_uf:        p.monto_uf,
        monto_pesos:     p.monto_pesos,
        estado:          p.estado,
        fecha_pago:      p.fecha_pago,
        metodo_pago:     p.metodo_pago,
        numero_poliza:   p.contrato?.numero_poliza   ?? '—',
        producto_nombre: p.contrato?.nombre_producto ?? 'Seguro CLC',
      })))

      setLoading(false)
    }

    load().catch(console.error)
  }, [router])

  /* ── KPIs ── */
  const pagados        = useMemo(() => pagos.filter((p) => p.estado === 'pagado'),  [pagos])
  const pendientes     = useMemo(() => pagos.filter((p) => p.estado !== 'pagado'),  [pagos])
  const totalPagadoUF  = useMemo(() => pagados.reduce((s, p) => s + p.monto_uf, 0),   [pagados])
  const totalPendienteUF = useMemo(() => pendientes.reduce((s, p) => s + p.monto_uf, 0), [pendientes])

  const proximoVenc = useMemo(() => {
    const sinPagar = pagos
      .filter((p) => p.estado === 'pendiente' || p.estado === 'vencido')
      .sort((a, b) => a.periodo.localeCompare(b.periodo))
    return sinPagar[0] ?? null
  }, [pagos])

  /* ── Años disponibles ── */
  const anios = useMemo(() => {
    const set = new Set(pagos.map((p) => p.periodo.split('-')[0]))
    return Array.from(set).sort((a, b) => parseInt(b) - parseInt(a))
  }, [pagos])

  /* ── Grupos filtrados para PagosAcordeon ── */
  const grupos = useMemo(() => {
    let filtered = pagos
    if (filtroEstado !== 'todos') {
      filtered = filtered.filter((p) => p.estado === filtroEstado)
    }

    const porAnio = filtered.reduce<Record<string, PagoFlat[]>>((acc, p) => {
      const anio = p.periodo.split('-')[0]
      if (!acc[anio]) acc[anio] = []
      acc[anio].push(p)
      return acc
    }, {})

    let result = Object.entries(porAnio)
      .sort(([a], [b]) => parseInt(b) - parseInt(a))
      .map(([anio, items]) => ({
        anio,
        pagos: items,
        totalUF: items.reduce((s, p) => s + p.monto_uf, 0),
      }))

    if (filtroAnio !== 'todos') {
      result = result.filter((g) => g.anio === filtroAnio)
    }

    return result
  }, [pagos, filtroAnio, filtroEstado])

  const PILLS: { key: string; label: string }[] = [
    { key: 'todos',    label: 'Todos'     },
    { key: 'pagado',   label: 'Pagado'    },
    { key: 'pendiente',label: 'Pendiente' },
  ]

  return (
    <div className="p-6 lg:p-8 max-w-7xl">
      {/* Encabezado */}
      <div className="mb-6">
        <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>
          Historial de Pagos
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {pagos.length} {pagos.length === 1 ? 'pago registrado' : 'pagos registrados'}
        </p>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-100 rounded-2xl h-16" />
          ))}
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div
            className="grid gap-3 mb-6"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}
          >
            {/* Total pagado */}
            <KpiCard
              label="Total pagado"
              value={`${totalPagadoUF.toFixed(2)} UF`}
              sub={
                <>
                  <span>{formatPesos(ufAPesos(totalPagadoUF))}</span>
                  <span className="block font-medium" style={{ color: '#22c55e' }}>
                    {pagados.length} cuotas pagadas
                  </span>
                </>
              }
            />

            {/* Pendiente */}
            <KpiCard
              label="Pendiente"
              value={totalPendienteUF === 0 ? 'Al día ✓' : `${totalPendienteUF.toFixed(2)} UF`}
              highlight={totalPendienteUF === 0}
              sub={
                totalPendienteUF === 0 ? (
                  <span style={{ color: '#22c55e' }}>Sin cuotas pendientes</span>
                ) : (
                  <>
                    <span>{formatPesos(ufAPesos(totalPendienteUF))}</span>
                    <span className="block">{pendientes.length} cuotas pendientes</span>
                  </>
                )
              }
            />

            {/* Próximo vencimiento */}
            <KpiCard
              label="Próximo vencimiento"
              value={
                proximoVenc
                  ? <span className="text-[18px]">{formatPeriodo(proximoVenc.periodo)}</span>
                  : 'Sin vencimientos'
              }
              highlight={!proximoVenc}
              sub={
                proximoVenc
                  ? `Período ${proximoVenc.periodo}`
                  : <span style={{ color: '#22c55e' }}>Al día ✓</span>
              }
            />
          </div>

          {/* Barra de filtros */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {/* Select año */}
            <select
              value={filtroAnio}
              onChange={(e) => setFiltroAnio(e.target.value)}
              className="text-[13px] font-medium px-3 py-1.5 rounded-lg border outline-none"
              style={{
                borderColor: '#e5e7eb',
                color: '#1b365d',
                backgroundColor: '#f8fafc',
              }}
            >
              <option value="todos">Todos los años</option>
              {anios.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>

            {/* Pills estado */}
            {PILLS.map((p) => (
              <button
                key={p.key}
                onClick={() => setFiltroEstado(p.key)}
                className="text-[12px] font-medium px-3 py-1.5 rounded-full transition-colors"
                style={{
                  backgroundColor: filtroEstado === p.key
                    ? 'rgba(52,95,185,0.08)'
                    : '#f8fafc',
                  color: filtroEstado === p.key ? '#345fb9' : '#8896a7',
                  border: filtroEstado === p.key
                    ? '1px solid rgba(52,95,185,0.2)'
                    : '1px solid transparent',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Acordeón con grupos filtrados */}
          <PagosAcordeon grupos={grupos} />
        </>
      )}
    </div>
  )
}
