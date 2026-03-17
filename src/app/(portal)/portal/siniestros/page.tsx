// Listado de siniestros del asegurado
// URL: /portal/siniestros

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export const metadata: Metadata = { title: 'Siniestros — Seguros CLC' }

function formatFecha(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const ESTADO_CONFIG: Record<string, { label: string; cls: string; dot: string }> = {
  ingresado:   { label: 'Ingresado',    cls: 'bg-blue-50  text-blue-700  border-blue-200',   dot: 'bg-blue-500'   },
  en_revision: { label: 'En Revisión',  cls: 'bg-amber-50 text-amber-700 border-amber-200',  dot: 'bg-amber-500'  },
  aprobado:    { label: 'Aprobado',     cls: 'bg-green-50 text-green-700 border-green-200',  dot: 'bg-green-500'  },
  rechazado:   { label: 'Rechazado',    cls: 'bg-red-50   text-red-700   border-red-200',    dot: 'bg-red-500'    },
  pagado:      { label: 'Pagado',       cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-600' },
}

export default async function SiniestrosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: siniestros } = await supabase
    .from('siniestros')
    .select(`
      *,
      contrato:contratos(
        numero_poliza,
        cotizacion:cotizaciones(producto:productos(nombre))
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const lista = (siniestros ?? []) as Array<{
    id: string
    descripcion: string
    fecha_ocurrencia: string
    monto_reclamado_uf: number | null
    monto_aprobado_uf: number | null
    estado: string
    observaciones: string | null
    created_at: string
    contrato: {
      numero_poliza: string
      cotizacion: { producto: { nombre: string } } | null
    } | null
  }>

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>
            Siniestros
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {lista.length} {lista.length === 1 ? 'denuncia registrada' : 'denuncias registradas'}
          </p>
        </div>
        <Link
          href="/portal/siniestros/nuevo"
          className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-xl text-white shadow-sm hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#a6bf00' }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo Siniestro
        </Link>
      </div>

      {lista.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#e8edf4' }}
          >
            <svg className="w-7 h-7" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
          </div>
          <p className="font-semibold" style={{ color: '#1b365d' }}>Sin siniestros registrados</p>
          <p className="text-sm text-gray-400 mt-1 mb-4">
            Si tuviste una prestación en Clínica Las Condes, puedes denunciarla aquí.
          </p>
          <Link
            href="/portal/siniestros/nuevo"
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-5 py-2.5 rounded-xl text-white hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#a6bf00' }}
          >
            Denunciar mi primer siniestro
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {lista.map((s) => {
            const cfg = ESTADO_CONFIG[s.estado] ?? { label: s.estado, cls: 'bg-gray-100 text-gray-600 border-gray-200', dot: 'bg-gray-400' }
            return (
              <div
                key={s.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5"
              >
                <div className="flex flex-wrap items-start gap-3">
                  <div className="flex-1 min-w-0">
                    {/* Producto */}
                    <p className="text-xs text-gray-400 mb-1">
                      {s.contrato?.cotizacion?.producto?.nombre ?? 'Seguro'} · Póliza {s.contrato?.numero_poliza ?? '—'}
                    </p>
                    {/* Descripción */}
                    <p className="font-semibold text-sm leading-snug" style={{ color: '#1b365d' }}>
                      {s.descripcion}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-gray-400">
                      <span>Fecha evento: <strong>{formatFecha(s.fecha_ocurrencia)}</strong></span>
                      <span>Ingresado: <strong>{formatFecha(s.created_at)}</strong></span>
                      {s.monto_reclamado_uf && (
                        <span>Reclamado: <strong>{s.monto_reclamado_uf} UF</strong></span>
                      )}
                      {s.monto_aprobado_uf && (
                        <span>Aprobado: <strong>{s.monto_aprobado_uf} UF</strong></span>
                      )}
                    </div>
                    {s.observaciones && (
                      <p className="mt-2 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                        <span className="font-medium">Observaciones:</span> {s.observaciones}
                      </p>
                    )}
                  </div>
                  {/* Badge estado */}
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border flex-shrink-0 ${cfg.cls}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                    {cfg.label}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
