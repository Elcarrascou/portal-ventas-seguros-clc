// Listado de pólizas del asegurado
// URL: /portal/polizas

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ufAPesos, formatPesos } from '@/constants/uf'

export const metadata: Metadata = { title: 'Mis Pólizas — Seguros CLC' }

function formatFecha(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const BADGE_ESTADO: Record<string, { label: string; cls: string }> = {
  vigente:    { label: 'Vigente',    cls: 'bg-green-100 text-green-700 border-green-200' },
  suspendido: { label: 'Suspendido', cls: 'bg-amber-100 text-amber-700 border-amber-200' },
  terminado:  { label: 'Terminado',  cls: 'bg-gray-100  text-gray-500  border-gray-200'  },
}

export default async function PolizasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: contratos } = await supabase
    .from('contratos')
    .select('*, cotizacion:cotizaciones(producto:productos(nombre, slug), plan:planes(nombre, coberturas))')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const lista = (contratos ?? []) as Array<{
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
  }>

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>
            Mis Pólizas
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {lista.length} {lista.length === 1 ? 'póliza registrada' : 'pólizas registradas'}
          </p>
        </div>
        <Link
          href="/seguros"
          className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-xl border transition-colors hover:bg-blue-50"
          style={{ color: '#345fb9', borderColor: '#345fb9' }}
        >
          + Nuevo seguro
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
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 12H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
          <p className="font-semibold" style={{ color: '#1b365d' }}>Sin pólizas aún</p>
          <p className="text-sm text-gray-400 mt-1 mb-4">Contrata tu primer seguro y protege lo que más importa.</p>
          <Link
            href="/seguros"
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-5 py-2.5 rounded-xl text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#a6bf00' }}
          >
            Ver seguros disponibles
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {lista.map((c) => {
            const badge = BADGE_ESTADO[c.estado] ?? { label: c.estado, cls: 'bg-gray-100 text-gray-500 border-gray-200' }
            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
              >
                {/* Cabecera */}
                <div className="flex flex-wrap items-start gap-3 mb-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-bold" style={{ color: '#1b365d' }}>
                        {c.cotizacion?.producto?.nombre ?? 'Seguro'}
                      </h2>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Póliza Nº {c.numero_poliza} · Plan {c.cotizacion?.plan?.nombre ?? '—'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold" style={{ color: '#1b365d' }}>
                      {c.prima_mensual_uf} UF
                    </p>
                    <p className="text-xs text-gray-400">{formatPesos(ufAPesos(c.prima_mensual_uf))}/mes</p>
                  </div>
                </div>

                {/* Fechas */}
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500 mb-4">
                  <span>Inicio: <strong>{formatFecha(c.fecha_inicio)}</strong></span>
                  <span>Término: <strong>{formatFecha(c.fecha_termino)}</strong></span>
                  <span>Pago: <strong className="capitalize">{c.medio_pago.toUpperCase()}</strong></span>
                </div>

                {/* Coberturas preview */}
                {c.cotizacion?.plan?.coberturas && c.cotizacion.plan.coberturas.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {c.cotizacion.plan.coberturas.slice(0, 3).map((cob, i) => (
                      <span
                        key={i}
                        className="text-xs px-2 py-0.5 rounded-md"
                        style={{ backgroundColor: '#e8edf4', color: '#5a6e8a' }}
                      >
                        {cob}
                      </span>
                    ))}
                    {c.cotizacion.plan.coberturas.length > 3 && (
                      <span className="text-xs px-2 py-0.5 rounded-md" style={{ backgroundColor: '#e8edf4', color: '#5a6e8a' }}>
                        +{c.cotizacion.plan.coberturas.length - 3} más
                      </span>
                    )}
                  </div>
                )}

                <Link
                  href={`/portal/polizas/${c.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-lg border transition-colors hover:bg-blue-50"
                  style={{ color: '#345fb9', borderColor: '#345fb9' }}
                >
                  Ver detalle →
                </Link>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
