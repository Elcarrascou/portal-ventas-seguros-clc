// Detalle de póliza individual
// URL: /portal/polizas/[id]

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ufAPesos, formatPesos } from '@/constants/uf'
import DescargarPolizaBtn from '@/components/portal/descargar-poliza-btn'

export const metadata: Metadata = { title: 'Detalle Póliza — Seguros CLC' }

function formatFecha(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const BADGE_CONTRATO: Record<string, { label: string; cls: string }> = {
  vigente:    { label: 'Vigente',    cls: 'bg-green-100 text-green-700' },
  suspendido: { label: 'Suspendido', cls: 'bg-amber-100 text-amber-700' },
  terminado:  { label: 'Terminado',  cls: 'bg-gray-100  text-gray-500'  },
}

const BADGE_CARGA: Record<string, string> = {
  conyuge: 'Cónyuge',
  hijo:    'Hijo/a',
}

export default async function PolizaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Obtener contrato verificando que pertenece al usuario (RLS + filtro explícito)
  const [contratoResult, cargasResult] = await Promise.all([
    supabase
      .from('contratos')
      .select(`
        *,
        cotizacion:cotizaciones(
          nombre, apellido, rut, email,
          producto:productos(nombre, descripcion, cobertura_maxima_uf, categoria),
          plan:planes(nombre, descripcion, coberturas, precio_uf)
        )
      `)
      .eq('id', id)
      .eq('user_id', user.id)
      .single(),
    supabase
      .from('solicitudes_carga')
      .select('*')
      .eq('contrato_id', id)
      .eq('user_id', user.id)
      .eq('estado', 'aprobada'),
  ])

  if (!contratoResult.data) notFound()

  const c = contratoResult.data as {
    id: string
    numero_poliza: string
    fecha_inicio: string
    fecha_termino: string
    prima_mensual_uf: number
    estado: string
    medio_pago: string
    cotizacion: {
      nombre: string | null
      apellido: string | null
      rut: string | null
      email: string | null
      producto: { nombre: string; descripcion: string | null; cobertura_maxima_uf: number | null; categoria: string }
      plan: { nombre: string; descripcion: string | null; coberturas: string[]; precio_uf: number }
    } | null
  }

  const cargas = (cargasResult.data ?? []) as Array<{
    id: string
    tipo_carga: string
    nombre: string
    apellido: string
    rut: string
    fecha_nacimiento: string
  }>

  const badge = BADGE_CONTRATO[c.estado] ?? { label: c.estado, cls: 'bg-gray-100 text-gray-500' }

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
        <Link href="/portal/polizas" className="hover:underline">Mis Pólizas</Link>
        <span>›</span>
        <span className="font-medium" style={{ color: '#1b365d' }}>
          Póliza {c.numero_poliza}
        </span>
      </nav>

      {/* Encabezado */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>
            {c.cotizacion?.producto?.nombre ?? 'Seguro'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Póliza Nº {c.numero_poliza}</p>
        </div>
        <span className={`text-sm font-semibold px-3 py-1 rounded-full ${badge.cls}`}>
          {badge.label}
        </span>
      </div>

      {/* Información del contrato */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
        <h2 className="text-sm font-semibold mb-4" style={{ color: '#1b365d' }}>
          Información del Contrato
        </h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div>
            <dt className="text-xs text-gray-400">Plan</dt>
            <dd className="font-medium mt-0.5">{c.cotizacion?.plan?.nombre ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400">Prima mensual</dt>
            <dd className="font-medium mt-0.5">
              {c.prima_mensual_uf} UF
              <span className="text-xs text-gray-400 ml-1">
                ({formatPesos(ufAPesos(c.prima_mensual_uf))})
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400">Fecha inicio</dt>
            <dd className="font-medium mt-0.5">{formatFecha(c.fecha_inicio)}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400">Fecha término</dt>
            <dd className="font-medium mt-0.5">{formatFecha(c.fecha_termino)}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400">Medio de pago</dt>
            <dd className="font-medium mt-0.5 uppercase">{c.medio_pago}</dd>
          </div>
          {c.cotizacion?.producto?.cobertura_maxima_uf && (
            <div>
              <dt className="text-xs text-gray-400">Cobertura máxima</dt>
              <dd className="font-medium mt-0.5">
                {c.cotizacion.producto.cobertura_maxima_uf.toLocaleString('es-CL')} UF
              </dd>
            </div>
          )}
        </dl>
      </section>

      {/* Coberturas */}
      {c.cotizacion?.plan?.coberturas && c.cotizacion.plan.coberturas.length > 0 && (
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <h2 className="text-sm font-semibold mb-4" style={{ color: '#1b365d' }}>Coberturas Incluidas</h2>
          <ul className="space-y-2">
            {c.cotizacion.plan.coberturas.map((cob, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <svg className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#a6bf00' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                <span style={{ color: '#1b365d' }}>{cob}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Cargas asociadas */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
        <h2 className="text-sm font-semibold mb-4" style={{ color: '#1b365d' }}>
          Cargas Asociadas ({cargas.length})
        </h2>
        {cargas.length === 0 ? (
          <p className="text-sm text-gray-400">No hay cargas registradas en esta póliza.</p>
        ) : (
          <div className="space-y-3">
            {cargas.map((carga) => (
              <div
                key={carga.id}
                className="flex items-center justify-between text-sm py-2 border-b border-gray-50 last:border-0"
              >
                <div>
                  <p className="font-medium" style={{ color: '#1b365d' }}>
                    {carga.nombre} {carga.apellido}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {BADGE_CARGA[carga.tipo_carga] ?? carga.tipo_carga} · RUT {carga.rut}
                  </p>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                  Aprobada
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Acciones */}
      <div className="flex flex-wrap gap-3">
        <DescargarPolizaBtn contratoId={c.id} />
        <Link
          href="/portal/siniestros/nuevo"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white text-sm shadow-md hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#a6bf00' }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Denunciar Siniestro
        </Link>
      </div>
    </div>
  )
}
