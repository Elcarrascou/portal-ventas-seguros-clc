// Endosos — Modificar asegurados en pólizas vigentes
// URL: /portal/endosos

import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Endosos — Seguros CLC' }

type CargaRaw = {
  id: string
  contrato_id: string
  nombre: string
  apellido: string | null
  rut: string | null
  tipo_carga: string | null
  created_at: string
  estado: string
}

type ContratoRaw = {
  id: string
  numero_poliza: string
  estado: string
  producto: { nombre: string; slug: string } | null
  cargas: CargaRaw[]
}

export default async function EndososPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Query 1: obtener contratos vigentes del usuario
  const { data: contratosData } = await supabase
    .from('contratos')
    .select(`
      id, numero_poliza, estado,
      producto:productos(nombre, slug)
    `)
    .eq('user_id', user.id)
    .eq('estado', 'vigente')
    .order('created_at', { ascending: false })

  const contratosBase = (contratosData ?? []) as unknown as
    Omit<ContratoRaw, 'cargas'>[]

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('nombre, apellido, rut')
    .eq('id', user.id)
    .maybeSingle()

  const nombreTitular = perfil
    ? `${perfil.nombre ?? ''} ${perfil.apellido ?? ''}`.trim() || 'Titular'
    : 'Titular'

  const rutTitular = perfil?.rut ?? '—'

  // Query 2: obtener solicitudes_carga para esos contratos
  const contratosIds = contratosBase.map(c => c.id)

  const { data: cargasData } = contratosIds.length > 0
    ? await supabase
        .from('solicitudes_carga')
        .select('id, contrato_id, nombre, apellido, rut, tipo_carga, created_at, estado')
        .in('contrato_id', contratosIds)
        .eq('estado', 'aprobada')
    : { data: [] }

  const cargas = (cargasData ?? []) as unknown as
    (CargaRaw & { contrato_id: string })[]

  // Combinar contratos con sus cargas
  const contratos: ContratoRaw[] = contratosBase.map(c => ({
    ...c,
    cargas: cargas.filter(cg => cg.contrato_id === c.id),
  }))

  const PARENTESCO_LABEL: Record<string, string> = {
    conyuge: 'Cónyuge',
    hijo:    'Hijo/a',
    padre:   'Padre',
    madre:   'Madre',
    hermano: 'Hermano/a',
    otro:    'Otro',
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      {/* Encabezado */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>
          Endosos
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Consulta y solicita modificaciones a los asegurados de tus pólizas vigentes.
        </p>
      </div>

      {contratos.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#e8edf4' }}
          >
            <svg className="w-7 h-7" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
          </div>
          <p className="font-semibold" style={{ color: '#1b365d' }}>Sin pólizas vigentes</p>
          <p className="text-sm text-gray-400 mt-1">Necesitas una póliza activa para gestionar endosos.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {contratos.map((contrato) => (
            <div
              key={contrato.id}
              className="bg-white rounded-2xl border shadow-sm overflow-hidden"
              style={{ borderColor: '#e8edf4' }}
            >
              {/* Header póliza */}
              <div
                className="px-6 py-4 flex items-center justify-between"
                style={{ backgroundColor: '#f8faff', borderBottom: '1px solid #e8edf4' }}
              >
                <div>
                  <p className="font-bold text-sm" style={{ color: '#1b365d' }}>
                    {contrato.producto?.nombre ?? 'Seguro'}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Póliza {contrato.numero_poliza}
                  </p>
                </div>
                <span
                  className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{ backgroundColor: '#dcfce7', color: '#15803d' }}
                >
                  Vigente
                </span>
              </div>

              {/* Asegurados */}
              <div className="divide-y" style={{ borderColor: '#f1f5f9' }}>
                {/* Titular */}
                <div className="px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                      style={{ backgroundColor: '#1b365d' }}
                    >
                      T
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: '#1b365d' }}>
                        {nombreTitular}
                      </p>
                      <p className="text-xs text-gray-400">
                        Titular · {rutTitular}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 italic">No modificable en línea</span>
                </div>

                {/* Cargas */}
                {contrato.cargas.map((carga) => (
                  <div key={carga.id} className="px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ backgroundColor: '#345fb9' }}
                      >
                        {(carga.nombre[0] ?? 'C').toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: '#1b365d' }}>
                          {carga.nombre} {carga.apellido ?? ''}
                        </p>
                        <p className="text-xs text-gray-400">
                          {PARENTESCO_LABEL[carga.tipo_carga ?? ''] ?? 'Carga'}
                          {carga.rut && ` · ${carga.rut}`}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/portal/endosos/${carga.id}/eliminar?poliza=${contrato.numero_poliza}&nombre=${encodeURIComponent(carga.nombre + (carga.apellido ? ' ' + carga.apellido : ''))}`}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                      style={{ color: '#ef4444', backgroundColor: '#fef2f2' }}
                    >
                      Solicitar eliminación
                    </Link>
                  </div>
                ))}

                {contrato.cargas.length === 0 && (
                  <div className="px-6 py-4 text-center text-xs text-gray-400">
                    Esta póliza no tiene cargas registradas.
                  </div>
                )}
              </div>

              {/* Footer informativo */}
              <div
                className="px-6 py-3 text-xs text-gray-400"
                style={{ backgroundColor: '#fafafa', borderTop: '1px solid #f1f5f9' }}
              >
                Para agregar una nueva carga o modificar datos del titular, contáctanos al 22 610 7000.
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Aviso legal */}
      <div
        className="mt-6 p-4 rounded-xl text-xs leading-relaxed"
        style={{ backgroundColor: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' }}
      >
        <strong>Información importante:</strong> Las solicitudes de endoso quedan sujetas a evaluación.
        Los cambios entran en vigor una vez aprobados por Seguros CLC S.A.
        Para urgencias comuníquese directamente al 22 610 7000.
      </div>
    </div>
  )
}
