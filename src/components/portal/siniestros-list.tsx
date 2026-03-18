'use client'
// Lista de siniestros con tabs — recibe datos del server component padre

import { useState } from 'react'
import Link from 'next/link'

type Siniestro = {
  id: string
  descripcion: string
  fecha_evento: string
  valor_prestacion_uf: number | null
  monto_aprobado: number | null
  estado: string
  observaciones: string | null
  created_at: string
  contrato: { numero_poliza: string } | null
}

const ESTADO_CFG: Record<string, { label: string; dot: string; bg: string; text: string }> = {
  ingresado:   { label: 'Ingresado',   dot: '#6b7fd7', bg: '#eff2ff', text: '#345fb9' },
  en_revision: { label: 'En revisión', dot: '#f59e0b', bg: '#fffbeb', text: '#92400e' },
  aprobado:    { label: 'Aprobado',    dot: '#22c55e', bg: '#f0fdf4', text: '#166534' },
  rechazado:   { label: 'Rechazado',   dot: '#ef4444', bg: '#fef2f2', text: '#7f1d1d' },
  pagado:      { label: 'Pagado',      dot: '#10b981', bg: '#ecfdf5', text: '#065f46' },
}

const TABS = [
  { key: 'todos',       label: 'Todos'       },
  { key: 'en_revision', label: 'En revisión' },
  { key: 'aprobado',    label: 'Aprobados'   },
  { key: 'rechazado',   label: 'Rechazados'  },
] as const

function formatFecha(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function SiniestrosList({ lista }: { lista: Siniestro[] }) {
  const [tab, setTab] = useState<string>('todos')

  const filtrados = tab === 'todos' ? lista : lista.filter(s => s.estado === tab)

  return (
    <>
      {/* Tabs */}
      <div
        className="flex gap-[2px] mb-5"
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e8edf4',
          borderRadius: 10,
          padding: 4,
        }}
        role="tablist"
      >
        {TABS.map(t => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className="flex-1 text-[12px] py-1.5 px-3 transition-all duration-100"
            style={{
              backgroundColor: tab === t.key ? 'rgba(52,95,185,0.08)' : 'transparent',
              color:           tab === t.key ? '#345fb9' : '#8896a7',
              fontWeight:      tab === t.key ? 600 : 500,
              borderRadius:    8,
            }}
          >
            {t.label}
            {t.key !== 'todos' && (
              <span
                className="ml-1.5 text-[10px] px-1 py-0.5 rounded"
                style={{
                  backgroundColor: tab === t.key ? '#f0f2f5' : 'transparent',
                  color: '#8896a7',
                }}
              >
                {lista.filter(s => s.estado === t.key).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Lista */}
      {filtrados.length === 0 ? (
        <div
          className="rounded-lg px-5 py-10 text-center"
          style={{ border: '1px solid #e5e7eb', backgroundColor: '#fff' }}
        >
          <p className="text-sm text-gray-400">Sin siniestros en esta categoría</p>
        </div>
      ) : (
        <div
          className="rounded-lg overflow-hidden"
          style={{ border: '1px solid #e5e7eb', backgroundColor: '#fff' }}
        >
          {filtrados.map((s, i) => {
            const cfg = ESTADO_CFG[s.estado] ?? { label: s.estado, dot: '#9aaabf', bg: '#f5f7fa', text: '#1b365d' }
            return (
              <div
                key={s.id}
                style={{ borderTop: i > 0 ? '1px solid #f0f2f5' : undefined }}
              >
                {/* Fila principal — 52px */}
                <div
                  className="flex items-center gap-3 px-4 cursor-pointer hover:bg-gray-50 transition-colors"
                  style={{ height: 52 }}
                >
                  {/* Dot estado */}
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: cfg.dot }}
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium truncate" style={{ color: '#1b365d' }}>
                      {s.descripcion}
                    </p>
                    <p className="text-[11px]" style={{ color: '#9aaabf' }}>
                      Póliza {s.contrato?.numero_poliza ?? '—'}
                    </p>
                  </div>

                  {/* Badge estado */}
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: cfg.bg, color: cfg.text }}
                  >
                    {cfg.label}
                  </span>

                  {/* Fecha */}
                  <span className="text-[11px] flex-shrink-0 hidden sm:block ml-1" style={{ color: '#9aaabf' }}>
                    {formatFecha(s.fecha_evento)}
                  </span>

                  {/* Ver detalle */}
                  <Link
                    href={`/portal/siniestros/${s.id}`}
                    className="text-[12px] font-semibold flex-shrink-0 hover:opacity-70 transition-opacity"
                    style={{ color: '#345fb9' }}
                    onClick={e => e.stopPropagation()}
                  >
                    Ver detalle →
                  </Link>
                </div>

                {/* Detalles adicionales si hay observaciones o monto */}
                {(s.observaciones || s.valor_prestacion_uf || s.monto_aprobado) && (
                  <div
                    className="px-4 pb-3 flex flex-wrap gap-x-5 gap-y-1"
                    style={{ borderTop: '1px solid #f8f9fa' }}
                  >
                    {s.valor_prestacion_uf && (
                      <span className="text-[11px]" style={{ color: '#8896a7' }}>
                        Reclamado: <strong style={{ color: '#1b365d' }}>{s.valor_prestacion_uf} UF</strong>
                      </span>
                    )}
                    {s.monto_aprobado && (
                      <span className="text-[11px]" style={{ color: '#8896a7' }}>
                        Aprobado: <strong style={{ color: '#166534' }}>{s.monto_aprobado} UF</strong>
                      </span>
                    )}
                    {s.observaciones && (
                      <span className="text-[11px] w-full" style={{ color: '#8896a7' }}>
                        {s.observaciones}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
