'use client'
// Componente cliente para gestión de avisos del portal
// Permite crear, activar/desactivar y eliminar avisos

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type AvisoPortal = {
  id: string
  titulo: string
  contenido: string
  tipo: string
  fecha_inicio: string | null
  fecha_fin: string | null
  activo: boolean
  solo_primera_vez: boolean
  created_at: string
}

type TipoBadge = {
  label: string
  bg: string
  color: string
}

const TIPO_CONFIG: Record<string, TipoBadge> = {
  informativo: { label: 'Informativo', bg: '#e8edf4', color: '#345fb9' },
  alerta:      { label: 'Alerta',      bg: '#fff7ed', color: '#c2410c' },
  urgente:     { label: 'Urgente',     bg: '#fef2f2', color: '#dc2626' },
}

const TIPOS = Object.keys(TIPO_CONFIG)

interface Props {
  initialData: AvisoPortal[]
}

function formatFecha(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export default function AvisosClient({ initialData }: Props) {
  const [avisos, setAvisos]                   = useState<AvisoPortal[]>(initialData)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [eliminando, setEliminando]           = useState<string | null>(null)
  const [toggling, setToggling]               = useState<string | null>(null)
  const [guardando, setGuardando]             = useState(false)
  const [error, setError]                     = useState('')

  // Campos nuevo aviso
  const [titulo, setTitulo]               = useState('')
  const [contenido, setContenido]         = useState('')
  const [tipo, setTipo]                   = useState('informativo')
  const [fechaInicio, setFechaInicio]     = useState('')
  const [fechaFin, setFechaFin]           = useState('')
  const [activoNew, setActivoNew]         = useState(true)
  const [soloFirst, setSoloFirst]         = useState(false)

  // --- Toggle activo ---
  async function handleToggle(aviso: AvisoPortal) {
    setToggling(aviso.id)
    setError('')

    // Optimista
    setAvisos((prev) =>
      prev.map((a) => (a.id === aviso.id ? { ...a, activo: !a.activo } : a))
    )

    const supabase = createClient()
    const { error: err } = await supabase
      .from('avisos_portal')
      .update({ activo: !aviso.activo })
      .eq('id', aviso.id)

    if (err) {
      setError(err.message)
      // Revertir
      setAvisos((prev) =>
        prev.map((a) => (a.id === aviso.id ? { ...a, activo: aviso.activo } : a))
      )
    }
    setToggling(null)
  }

  // --- Eliminar ---
  async function handleEliminar(avisoId: string) {
    setEliminando(avisoId)
    setError('')

    // Optimista
    setAvisos((prev) => prev.filter((a) => a.id !== avisoId))

    const supabase = createClient()
    const { error: err } = await supabase
      .from('avisos_portal')
      .delete()
      .eq('id', avisoId)

    if (err) {
      setError(err.message)
      setAvisos(initialData)
    }
    setEliminando(null)
  }

  // --- Crear nuevo aviso ---
  async function handleGuardar(e: React.FormEvent) {
    e.preventDefault()
    setGuardando(true)
    setError('')

    const supabase = createClient()
    const { data, error: err } = await supabase
      .from('avisos_portal')
      .insert({
        titulo:           titulo.trim(),
        contenido:        contenido.trim(),
        tipo,
        fecha_inicio:     fechaInicio || null,
        fecha_fin:        fechaFin || null,
        activo:           activoNew,
        solo_primera_vez: soloFirst,
      })
      .select('id, titulo, contenido, tipo, fecha_inicio, fecha_fin, activo, solo_primera_vez, created_at')
      .single()

    if (err || !data) {
      setError(err?.message ?? 'Error al guardar el aviso')
      setGuardando(false)
      return
    }

    setAvisos((prev) => [data as AvisoPortal, ...prev])

    // Resetear formulario
    setTitulo('')
    setContenido('')
    setTipo('informativo')
    setFechaInicio('')
    setFechaFin('')
    setActivoNew(true)
    setSoloFirst(false)
    setMostrarFormulario(false)
    setGuardando(false)
  }

  function cancelarFormulario() {
    setMostrarFormulario(false)
    setError('')
    setTitulo('')
    setContenido('')
    setTipo('informativo')
    setFechaInicio('')
    setFechaFin('')
    setActivoNew(true)
    setSoloFirst(false)
  }

  return (
    <div className="max-w-3xl">
      {/* Encabezado */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Avisos Portal</h1>
          <p className="text-sm text-gray-500 mt-0.5">{avisos.length} aviso{avisos.length !== 1 ? 's' : ''}</p>
        </div>
        {!mostrarFormulario && (
          <button
            type="button"
            onClick={() => setMostrarFormulario(true)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-xl text-white hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#a6bf00' }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nuevo Aviso
          </button>
        )}
      </div>

      {/* Formulario nuevo aviso (inline panel) */}
      {mostrarFormulario && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-5">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Nuevo aviso</h2>
          </div>
          <form onSubmit={handleGuardar} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Título <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                required
                placeholder="Ej: Mantenimiento programado"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Contenido <span className="text-red-400">*</span>
              </label>
              <textarea
                value={contenido}
                onChange={(e) => setContenido(e.target.value)}
                required
                rows={4}
                placeholder="Texto del aviso que verán los usuarios..."
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Tipo</label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
                >
                  {TIPOS.map((t) => (
                    <option key={t} value={t}>{TIPO_CONFIG[t].label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Fecha inicio</label>
                <input
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Fecha fin</label>
                <input
                  type="date"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={activoNew}
                  onChange={(e) => setActivoNew(e.target.checked)}
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm font-medium" style={{ color: '#1b365d' }}>Activo al crear</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={soloFirst}
                  onChange={(e) => setSoloFirst(e.target.checked)}
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm font-medium" style={{ color: '#1b365d' }}>Solo primera vez</span>
              </label>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={cancelarFormulario}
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
                {guardando ? 'Guardando...' : 'Guardar aviso'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Error global */}
      {error && !mostrarFormulario && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-5">
          {error}
        </div>
      )}

      {/* Lista de avisos */}
      {avisos.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
          <p className="text-gray-400 text-sm">No hay avisos creados.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {avisos.map((aviso) => {
            const tipoCfg = TIPO_CONFIG[aviso.tipo] ?? TIPO_CONFIG.informativo
            return (
              <div
                key={aviso.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold truncate" style={{ color: '#1b365d' }}>
                        {aviso.titulo}
                      </h3>
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: tipoCfg.bg, color: tipoCfg.color }}
                      >
                        {tipoCfg.label}
                      </span>
                      {aviso.solo_primera_vez && (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: '#f0fdf4', color: '#16a34a' }}>
                          1ª vez
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{aviso.contenido}</p>
                    <p className="text-xs text-gray-400 mt-1.5">
                      Vigencia: {formatFecha(aviso.fecha_inicio)} → {formatFecha(aviso.fecha_fin)}
                    </p>
                  </div>

                  {/* Controles */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Toggle activo */}
                    <button
                      type="button"
                      onClick={() => handleToggle(aviso)}
                      disabled={toggling === aviso.id}
                      aria-label={aviso.activo ? 'Desactivar aviso' : 'Activar aviso'}
                      className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 focus:outline-none disabled:opacity-50 ${
                        aviso.activo ? '' : 'bg-gray-200'
                      }`}
                      style={aviso.activo ? { backgroundColor: '#a6bf00' } : {}}
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                          aviso.activo ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>

                    {/* Eliminar */}
                    <button
                      type="button"
                      onClick={() => handleEliminar(aviso.id)}
                      disabled={eliminando === aviso.id}
                      aria-label="Eliminar aviso"
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                    >
                      {eliminando === aviso.id ? (
                        <div className="w-3.5 h-3.5 border border-t-transparent border-red-400 rounded-full animate-spin" />
                      ) : (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
