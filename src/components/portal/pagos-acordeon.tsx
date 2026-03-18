'use client'
// Acordeón de pagos agrupados por año
// Recibe los pagos como prop (no fetcha en cliente)

import { useState } from 'react'
import { formatPesos } from '@/constants/uf'

type PagoPrima = {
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

type GrupoAnio = {
  anio: string
  pagos: PagoPrima[]
  totalUF: number
}

const ESTADO_CFG: Record<string, { label: string; cls: string }> = {
  pendiente: { label: 'Pendiente', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  pagado:    { label: 'Pagado',    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  vencido:   { label: 'Vencido',   cls: 'bg-red-50 text-red-700 border-red-200' },
  anulado:   { label: 'Anulado',   cls: 'bg-gray-100 text-gray-500 border-gray-200' },
}

function formatPeriodo(periodo: string) {
  // periodo = "2024-03"
  const [anio, mes] = periodo.split('-')
  const fecha = new Date(parseInt(anio), parseInt(mes) - 1, 1)
  return fecha.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })
}

function formatFecha(d: string) {
  return new Date(d.replace(' ', 'T')).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })
}

const METODO_LABEL: Record<string, string> = {
  webpay:         'WebPay',
  transferencia:  'Transferencia',
  debito_automatico: 'Débito Automático',
}

export default function PagosAcordeon({ grupos }: { grupos: GrupoAnio[] }) {
  const [abiertos, setAbiertos] = useState<Set<string>>(
    new Set(grupos.length > 0 ? [grupos[0].anio] : [])
  )

  function toggle(anio: string) {
    setAbiertos((prev) => {
      const next = new Set(prev)
      if (next.has(anio)) next.delete(anio)
      else next.add(anio)
      return next
    })
  }

  if (grupos.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#e8edf4' }}>
          <svg className="w-7 h-7" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
          </svg>
        </div>
        <p className="font-semibold" style={{ color: '#1b365d' }}>Sin pagos registrados</p>
        <p className="text-sm text-gray-400 mt-1">Aquí aparecerá el historial de pagos de tu prima mensual.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {grupos.map(({ anio, pagos, totalUF }) => {
        const abierto = abiertos.has(anio)
        const pagados = pagos.filter((p) => p.estado === 'pagado').length
        return (
          <div key={anio} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Header acordeón */}
            <button
              type="button"
              onClick={() => toggle(anio)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: '#1b365d' }}
                >
                  {anio.slice(2)}
                </div>
                <div className="text-left">
                  <p className="font-semibold text-sm" style={{ color: '#1b365d' }}>{anio}</p>
                  <p className="text-xs text-gray-400">{pagados} de {pagos.length} pagos · {totalUF.toFixed(2)} UF total</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/certificados/pagos?anio=${anio}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                  style={{ backgroundColor: '#e8edf4', color: '#345fb9' }}
                  title={`Descargar certificado ${anio}`}
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Certificado
                </a>
                <svg
                  className={`w-5 h-5 text-gray-400 transition-transform ${abierto ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </button>

            {/* Filas de pagos */}
            {abierto && (
              <div className="divide-y divide-gray-50 border-t border-gray-50">
                {pagos.map((p) => {
                  const est = ESTADO_CFG[p.estado] ?? { label: p.estado, cls: 'bg-gray-100 text-gray-600 border-gray-200' }
                  return (
                    <div key={p.id} className="px-5 py-3.5 flex items-center justify-between gap-4 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium capitalize" style={{ color: '#1b365d' }}>
                          {formatPeriodo(p.periodo)}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {p.producto_nombre} · Póliza {p.numero_poliza}
                          {p.fecha_pago && ` · Pagado el ${formatFecha(p.fecha_pago)}`}
                          {p.metodo_pago && ` · ${METODO_LABEL[p.metodo_pago] ?? p.metodo_pago}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-sm font-bold" style={{ color: '#1b365d' }}>{p.monto_uf} UF</p>
                          <p className="text-xs text-gray-400">{formatPesos(p.monto_pesos)}</p>
                        </div>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${est.cls}`}>
                          {est.label}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
