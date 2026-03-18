// Tabla de pólizas del asegurado — diseño tabla elegante
// Recibe lista del server component padre; no necesita estado

import Link from 'next/link'
import { ufAPesos, formatPesos } from '@/constants/uf'

type Contrato = {
  id: string
  numero_poliza: string
  prima_mensual_uf: number
  fecha_inicio: string
  fecha_termino: string
  estado: string
  medio_pago: string
  cotizacion: {
    producto: { nombre: string; slug: string }
    plan: { nombre: string; coberturas: string[] }
  } | null
}

const ESTADO_CFG: Record<string, { label: string; dot: string }> = {
  vigente:    { label: 'Vigente',    dot: '#22c55e' },
  suspendido: { label: 'Suspendido', dot: '#f59e0b' },
  terminado:  { label: 'Terminado',  dot: '#9aaabf' },
}

const TH_STYLE: React.CSSProperties = {
  textAlign: 'left',
  padding: '10px 16px',
  fontSize: 11,
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  color: '#8896a7',
  whiteSpace: 'nowrap',
}

export default function PolizasRows({ lista, valorUF }: { lista: Contrato[]; valorUF: number }) {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e8edf4',
        borderRadius: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        overflow: 'hidden',
      }}
    >
      <div className="overflow-x-auto">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e8edf4' }}>
              <th style={TH_STYLE}>Producto</th>
              <th style={TH_STYLE}>N° Póliza</th>
              <th style={{ ...TH_STYLE }} className="hidden sm:table-cell">Plan</th>
              <th style={TH_STYLE}>Estado</th>
              <th style={{ ...TH_STYLE }} className="hidden md:table-cell">Prima UF</th>
              <th style={{ ...TH_STYLE }} className="hidden md:table-cell">Prima CLP</th>
              <th style={{ ...TH_STYLE, textAlign: 'right' }}></th>
            </tr>
          </thead>
          <tbody>
            {lista.map((c, i) => {
              const cfg = ESTADO_CFG[c.estado] ?? { label: c.estado, dot: '#9aaabf' }
              return (
                <tr
                  key={c.id}
                  className="hover:bg-[#f8fafc] transition-colors"
                  style={{ borderTop: i > 0 ? '1px solid #f0f2f5' : undefined }}
                >
                  {/* Producto */}
                  <td style={{ padding: '14px 16px' }}>
                    <p
                      className="text-[13px] leading-snug"
                      style={{ color: '#1b365d', fontWeight: 600 }}
                    >
                      {c.cotizacion?.producto?.nombre ?? 'Seguro CLC'}
                    </p>
                    {/* Prima en móvil */}
                    <p
                      className="text-[11px] mt-0.5 md:hidden"
                      style={{ color: '#8896a7' }}
                    >
                      {c.prima_mensual_uf} UF · {formatPesos(ufAPesos(c.prima_mensual_uf, valorUF))}/mes
                    </p>
                  </td>

                  {/* N° Póliza */}
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      className="text-[12px]"
                      style={{ fontFamily: 'monospace', color: '#8896a7' }}
                    >
                      {c.numero_poliza}
                    </span>
                  </td>

                  {/* Plan */}
                  <td style={{ padding: '14px 16px' }} className="hidden sm:table-cell">
                    <span
                      className="text-[11px] px-2.5 py-1 rounded-full whitespace-nowrap"
                      style={{
                        backgroundColor: 'rgba(52,95,185,0.08)',
                        color: '#345fb9',
                        fontWeight: 600,
                      }}
                    >
                      {c.cotizacion?.plan?.nombre ?? '—'}
                    </span>
                  </td>

                  {/* Estado */}
                  <td style={{ padding: '14px 16px' }}>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: cfg.dot }}
                      />
                      <span
                        className="text-[12px]"
                        style={{ color: '#1b365d', fontWeight: 500 }}
                      >
                        {cfg.label}
                      </span>
                    </span>
                  </td>

                  {/* Prima UF */}
                  <td style={{ padding: '14px 16px' }} className="hidden md:table-cell">
                    <span
                      className="text-[13px]"
                      style={{ color: '#1b365d', fontWeight: 600 }}
                    >
                      {c.prima_mensual_uf} UF
                    </span>
                  </td>

                  {/* Prima CLP */}
                  <td style={{ padding: '14px 16px' }} className="hidden md:table-cell">
                    <span className="text-[12px]" style={{ color: '#8896a7' }}>
                      {formatPesos(ufAPesos(c.prima_mensual_uf, valorUF))}/mes
                    </span>
                  </td>

                  {/* Acción */}
                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                    <Link
                      href={`/portal/polizas/${c.id}`}
                      className="text-[12px] hover:opacity-70 transition-opacity whitespace-nowrap"
                      style={{ color: '#345fb9', fontWeight: 600 }}
                    >
                      Ver detalle →
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
