// Listado de solicitudes de carga del asegurado
// URL: /portal/cargas

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export const metadata: Metadata = { title: 'Mis Cargas — Seguros CLC' }

function formatFecha(dateStr: string) {
  return new Date(dateStr.replace(' ', 'T')).toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const ESTADO_CARGA: Record<string, { label: string; cls: string }> = {
  pendiente: { label: 'Pendiente', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  aprobada:  { label: 'Aprobada',  cls: 'bg-green-50 text-green-700 border-green-200' },
  rechazada: { label: 'Rechazada', cls: 'bg-red-50   text-red-700   border-red-200'   },
}

const TIPO_CARGA: Record<string, string> = {
  conyuge: 'Cónyuge',
  hijo:    'Hijo/a',
}

export default async function CargasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data, error } = await supabase
    .from('solicitudes_carga')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const cargas = data ?? []

  const cargasConDetalle = await Promise.all(
    cargas.map(async (c) => {
      const { data: contrato } = await supabase
        .from('contratos')
        .select('numero_poliza')
        .eq('id', c.contrato_id)
        .maybeSingle()
      return { ...c, contrato }
    })
  )

  const lista = cargasConDetalle as Array<{
    id: string
    tipo_carga: string
    nombre: string
    apellido: string
    rut: string
    fecha_nacimiento: string
    estado: string
    observaciones: string | null
    created_at: string
    contrato: { numero_poliza: string } | null
  }>

  return (
    <div className="p-6 lg:p-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>
            Mis Cargas
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {lista.length} {lista.length === 1 ? 'solicitud registrada' : 'solicitudes registradas'}
          </p>
        </div>
        <Link
          href="/portal/cargas/nueva"
          className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-xl text-white shadow-sm hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#a6bf00' }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Agregar Carga
        </Link>
      </div>

      {/* Info */}
      <div
        className="flex items-start gap-3 text-sm rounded-xl px-4 py-3 mb-6"
        style={{ backgroundColor: '#e8edf4', color: '#5a6e8a' }}
      >
        <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
        </svg>
        Las solicitudes son revisadas por un ejecutivo en <strong>&nbsp;48 horas hábiles&nbsp;</strong>.
        Se notificará por email al aprobar o rechazar.
      </div>

      {lista.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#e8edf4' }}
          >
            <svg className="w-7 h-7" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          </div>
          <p className="font-semibold" style={{ color: '#1b365d' }}>Sin cargas registradas</p>
          <p className="text-sm text-gray-400 mt-1 mb-4">
            Puedes incluir a tu cónyuge e hijos en tu póliza de salud.
          </p>
          <Link
            href="/portal/cargas/nueva"
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-5 py-2.5 rounded-xl text-white hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#a6bf00' }}
          >
            Agregar primera carga
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {lista.map((s) => {
            const badge = ESTADO_CARGA[s.estado] ?? { label: s.estado, cls: 'bg-gray-100 text-gray-500 border-gray-200' }
            return (
              <div
                key={s.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5"
              >
                <div className="flex flex-wrap items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-md"
                        style={{ backgroundColor: '#e8edf4', color: '#345fb9' }}
                      >
                        {TIPO_CARGA[s.tipo_carga] ?? s.tipo_carga}
                      </span>
                      <p className="text-xs text-gray-400">
                        Póliza {s.contrato?.numero_poliza ?? '—'}
                      </p>
                    </div>
                    <p className="font-semibold text-sm" style={{ color: '#1b365d' }}>
                      {s.nombre} {s.apellido}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-gray-400">
                      <span>RUT: <strong>{s.rut}</strong></span>
                      <span>Nacimiento: <strong>{formatFecha(s.fecha_nacimiento)}</strong></span>
                      <span>Enviada: <strong>{formatFecha(s.created_at)}</strong></span>
                    </div>
                    {s.observaciones && (
                      <p className="mt-2 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                        <span className="font-medium">Observaciones:</span> {s.observaciones}
                      </p>
                    )}
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border flex-shrink-0 ${badge.cls}`}>
                    {badge.label}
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
