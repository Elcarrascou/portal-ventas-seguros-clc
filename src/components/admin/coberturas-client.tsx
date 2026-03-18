'use client'
// Componente cliente para gestión de coberturas de un plan
// Soporta agregar y eliminar coberturas con actualización optimista

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type CoberturaPlan = {
  id: string
  tipo_prestacion: string
  porcentaje_cobertura: number | null
  tope_uf: number | null
  descripcion: string | null
}

const TIPO_LABELS: Record<string, string> = {
  consultas:        'Consultas',
  examenes:         'Exámenes',
  hospitalizacion:  'Hospitalización',
  urgencia:         'Urgencia',
  medicamentos:     'Medicamentos',
  dental:           'Dental',
  maternidad:       'Maternidad',
}

const TIPOS_PRESTACION = Object.keys(TIPO_LABELS)

interface Props {
  planId: string
  initialData: CoberturaPlan[]
}

export default function CoberturasClient({ planId, initialData }: Props) {
  const [coberturas, setCoberturas]             = useState<CoberturaPlan[]>(initialData)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [eliminando, setEliminando]             = useState<string | null>(null)
  const [guardando, setGuardando]               = useState(false)
  const [error, setError]                       = useState('')

  // Campos del formulario de nueva cobertura
  const [tipoPrestacion, setTipoPrestacion]         = useState(TIPOS_PRESTACION[0])
  const [porcentaje, setPorcentaje]                 = useState('')
  const [topeUf, setTopeUf]                         = useState('')
  const [descripcionNew, setDescripcionNew]         = useState('')

  // --- Eliminar cobertura ---
  async function handleEliminar(cobId: string) {
    setEliminando(cobId)
    setError('')

    // Actualización optimista: quitar de la lista inmediatamente
    setCoberturas((prev) => prev.filter((c) => c.id !== cobId))

    const supabase = createClient()
    const { error: err } = await supabase
      .from('coberturas_plan')
      .delete()
      .eq('id', cobId)

    if (err) {
      // Revertir si falla
      setError(err.message)
      setCoberturas(initialData)
    }
    setEliminando(null)
  }

  // --- Agregar cobertura ---
  async function handleAgregar(e: React.FormEvent) {
    e.preventDefault()
    setGuardando(true)
    setError('')

    const nuevaOptimista: CoberturaPlan = {
      id:                    'tmp-' + Date.now(),
      tipo_prestacion:       tipoPrestacion,
      porcentaje_cobertura:  porcentaje ? parseFloat(porcentaje) : null,
      tope_uf:               topeUf ? parseFloat(topeUf) : null,
      descripcion:           descripcionNew.trim() || null,
    }

    // Optimista: añadir inmediatamente
    setCoberturas((prev) => [...prev, nuevaOptimista])

    const supabase = createClient()
    const { data, error: err } = await supabase
      .from('coberturas_plan')
      .insert({
        plan_id:              planId,
        tipo_prestacion:      tipoPrestacion,
        porcentaje_cobertura: porcentaje ? parseFloat(porcentaje) : null,
        tope_uf:              topeUf ? parseFloat(topeUf) : null,
        descripcion:          descripcionNew.trim() || null,
      })
      .select('id, tipo_prestacion, porcentaje_cobertura, tope_uf, descripcion')
      .single()

    if (err || !data) {
      setError(err?.message ?? 'Error al agregar cobertura')
      // Revertir optimista
      setCoberturas((prev) => prev.filter((c) => c.id !== nuevaOptimista.id))
      setGuardando(false)
      return
    }

    // Reemplazar registro temporal con el real
    setCoberturas((prev) =>
      prev.map((c) => (c.id === nuevaOptimista.id ? (data as CoberturaPlan) : c))
    )

    // Resetear formulario
    setTipoPrestacion(TIPOS_PRESTACION[0])
    setPorcentaje('')
    setTopeUf('')
    setDescripcionNew('')
    setMostrarFormulario(false)
    setGuardando(false)
  }

  return (
    <div className="space-y-5">
      {/* Tabla de coberturas existentes */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>
              Coberturas registradas
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">{coberturas.length} coberturas</p>
          </div>
        </div>

        {coberturas.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-gray-400 text-sm">Sin coberturas registradas para este plan.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: '#f8faff' }}>
                  {['Tipo Prestación', '% Cobertura', 'Tope UF', 'Descripción', 'Eliminar'].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {coberturas.map((cob) => (
                  <tr key={cob.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <span
                        className="text-xs font-semibold px-2.5 py-1 rounded-full"
                        style={{ backgroundColor: '#e8edf4', color: '#1b365d' }}
                      >
                        {TIPO_LABELS[cob.tipo_prestacion] ?? cob.tipo_prestacion}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700 font-medium">
                      {cob.porcentaje_cobertura !== null ? `${cob.porcentaje_cobertura}%` : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {cob.tope_uf !== null ? `${cob.tope_uf} UF` : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs max-w-xs truncate">
                      {cob.descripcion ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleEliminar(cob.id)}
                        disabled={eliminando === cob.id}
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                        aria-label="Eliminar cobertura"
                      >
                        {eliminando === cob.id ? (
                          <div className="w-3.5 h-3.5 border border-t-transparent border-red-400 rounded-full animate-spin" />
                        ) : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Error global */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Formulario para agregar */}
      {!mostrarFormulario ? (
        <button
          type="button"
          onClick={() => setMostrarFormulario(true)}
          className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl text-white hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#a6bf00' }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Agregar cobertura
        </button>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Nueva cobertura</h2>
          </div>

          <form onSubmit={handleAgregar} className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Tipo prestación */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Tipo de prestación <span className="text-red-400">*</span>
                </label>
                <select
                  value={tipoPrestacion}
                  onChange={(e) => setTipoPrestacion(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
                >
                  {TIPOS_PRESTACION.map((t) => (
                    <option key={t} value={t}>{TIPO_LABELS[t]}</option>
                  ))}
                </select>
              </div>

              {/* Porcentaje */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  % Cobertura
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={porcentaje}
                  onChange={(e) => setPorcentaje(e.target.value)}
                  placeholder="Ej: 80"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>

              {/* Tope UF */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Tope UF <span className="text-gray-400">(opcional)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={topeUf}
                  onChange={(e) => setTopeUf(e.target.value)}
                  placeholder="Ej: 500"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Descripción <span className="text-gray-400">(opcional)</span>
                </label>
                <input
                  type="text"
                  value={descripcionNew}
                  onChange={(e) => setDescripcionNew(e.target.value)}
                  placeholder="Detalle adicional"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMostrarFormulario(false)
                  setError('')
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-50"
                style={{ backgroundColor: '#a6bf00' }}
              >
                {guardando ? 'Agregando...' : 'Agregar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
