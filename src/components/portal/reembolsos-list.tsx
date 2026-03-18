'use client'
// Lista de reembolsos con tabs — recibe datos del server component padre

import { useState } from 'react'
import Link from 'next/link'
import { formatPesos } from '@/constants/uf'

type Reembolso = {
  id: string
  tipo_atencion: string
  beneficiario_nombre: string
  fecha_atencion: string
  monto_solicitado_reembolso: number
  monto_aprobado: number | null
  estado: string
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

const TIPO_CFG: Record<string, { label: string; bg: string; text: string }> = {
  ambulatorio:   { label: 'Ambulatorio',  bg: '#e8edf4', text: '#345fb9' },
  hospitalario:  { label: 'Hospitalario', bg: '#1b365d', text: '#ffffff' },
  dental:        { label: 'Dental',       bg: '#dce8f5', text: '#4a75b3' },
  medicamentos:  { label: 'Medicamentos', bg: '#f0f7e0', text: '#6b8f00' },
  urgencia:      { label: 'Urgencia',     bg: '#fef2f2', text: '#dc2626' },
}

const TABS = [
  { key: 'todos',       label: 'Todos'       },
  { key: 'en_revision', label: 'En revisión' },
  { key: 'aprobado',    label: 'Aprobados'   },
  { key: 'pagado',      label: 'Pagados'     },
] as const

function formatFecha(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function ReembolsosList({ lista }: { lista: Reembolso[] }) {
  const [tab, setTab] = useState<string>('todos')

  const filtrados = tab === 'todos' ? lista : lista.filter(r => r.estado === tab)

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
                style={{ color: '#8896a7' }}
              >
                {lista.filter(r => r.estado === t.key).length}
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
          <p className="text-sm text-gray-400">Sin reembolsos en esta categoría</p>
        </div>
      ) : (
        <div
          className="rounded-lg overflow-hidden"
          style={{ border: '1px solid #e5e7eb', backgroundColor: '#fff' }}
        >
          {filtrados.map((r, i) => {
            const estadoCfg = ESTADO_CFG[r.estado] ?? { label: r.estado, dot: '#9aaabf', bg: '#f5f7fa', text: '#1b365d' }
            const tipoCfg   = TIPO_CFG[r.tipo_atencion] ?? { label: r.tipo_atencion, bg: '#e8edf4', text: '#1b365d' }
            return (
              <div
                key={r.id}
                className="flex items-center gap-3 px-4 cursor-pointer hover:bg-gray-50 transition-colors"
                style={{
                  height:    52,
                  borderTop: i > 0 ? '1px solid #f0f2f5' : undefined,
                }}
              >
                {/* Tipo atención */}
                <span
                  className="text-[10px] font-semibold px-1.5 py-0.5 rounded flex-shrink-0"
                  style={{ backgroundColor: tipoCfg.bg, color: tipoCfg.text }}
                >
                  {tipoCfg.label}
                </span>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium truncate" style={{ color: '#1b365d' }}>
                    {r.beneficiario_nombre}
                  </p>
                  <p className="text-[11px]" style={{ color: '#9aaabf' }}>
                    Póliza {r.contrato?.numero_poliza ?? '—'} · {formatFecha(r.fecha_atencion)}
                  </p>
                </div>

                {/* Montos */}
                <div className="text-right flex-shrink-0 hidden sm:block">
                  <p className="text-[12px] font-semibold" style={{ color: '#1b365d' }}>
                    {formatPesos(r.monto_solicitado_reembolso)}
                  </p>
                  {r.monto_aprobado != null && (
                    <p className="text-[11px]" style={{ color: '#166534' }}>
                      Aprobado: {formatPesos(r.monto_aprobado)}
                    </p>
                  )}
                </div>

                {/* Estado badge */}
                <span
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ml-1"
                  style={{ backgroundColor: estadoCfg.bg, color: estadoCfg.text }}
                >
                  {estadoCfg.label}
                </span>

                {/* Ver detalle */}
                <Link
                  href={`/portal/reembolsos/${r.id}`}
                  className="text-[12px] font-semibold flex-shrink-0 hover:opacity-70 transition-opacity"
                  style={{ color: '#345fb9' }}
                  onClick={e => e.stopPropagation()}
                >
                  Ver detalle →
                </Link>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
