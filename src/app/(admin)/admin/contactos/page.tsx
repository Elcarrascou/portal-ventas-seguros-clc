'use client'
// Gestión de mensajes de contacto — Panel Admin
// URL: /admin/contactos

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

type Contacto = {
  id: string
  nombre: string
  rut: string
  email: string
  telefono: string | null
  tipo_consulta: string
  mensaje: string
  estado: 'pendiente' | 'en_gestion' | 'resuelto'
  created_at: string
}

const TIPO_LABEL: Record<string, string> = {
  cotizar:   'Cotizar seguro',
  poliza:    'Póliza vigente',
  reembolso: 'Reembolso',
  siniestro: 'Siniestro',
  otra:      'Otra consulta',
}

const ESTADO_CFG = {
  pendiente:   { label: 'Pendiente',   cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  en_gestion:  { label: 'En gestión',  cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  resuelto:    { label: 'Resuelto',    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
} as const

function fmtFecha(d: string) {
  return new Date(d).toLocaleDateString('es-CL', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export default function AdminContactosPage() {
  const [contactos, setContactos]         = useState<Contacto[]>([])
  const [cargando, setCargando]           = useState(true)
  const [filtroEstado, setFiltroEstado]   = useState('')
  const [filtroTipo, setFiltroTipo]       = useState('')
  const [detalle, setDetalle]             = useState<Contacto | null>(null)
  const [actualizando, setActualizando]   = useState<string | null>(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    const supabase = createClient()
    let q = supabase
      .from('contactos')
      .select('*')
      .order('created_at', { ascending: false })

    if (filtroEstado) q = q.eq('estado', filtroEstado)
    if (filtroTipo)   q = q.eq('tipo_consulta', filtroTipo)

    const { data } = await q
    setContactos((data ?? []) as Contacto[])
    setCargando(false)
  }, [filtroEstado, filtroTipo])

  useEffect(() => { cargar() }, [cargar])

  async function cambiarEstado(id: string, estado: Contacto['estado']) {
    setActualizando(id)
    const supabase = createClient()
    await supabase.from('contactos').update({ estado }).eq('id', id)
    setContactos(prev => prev.map(c => c.id === id ? { ...c, estado } : c))
    if (detalle?.id === id) setDetalle(prev => prev ? { ...prev, estado } : null)
    setActualizando(null)
  }

  const pendientes = contactos.filter(c => c.estado === 'pendiente').length

  return (
    <div className="p-6 lg:p-8">
      {/* Encabezado */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Mensajes de Contacto</h1>
          <p className="text-sm text-gray-500 mt-0.5">{contactos.length} mensajes · {pendientes} pendientes</p>
        </div>
        {pendientes > 0 && (
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
            style={{ backgroundColor: '#fef3c7', color: '#92400e' }}
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            {pendientes} sin gestionar
          </span>
        )}
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={filtroEstado}
          onChange={e => setFiltroEstado(e.target.value)}
          className="px-3 py-2 rounded-xl text-sm border outline-none"
          style={{ borderColor: '#e8edf4', color: '#1b365d', backgroundColor: '#fff' }}
        >
          <option value="">Todos los estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="en_gestion">En gestión</option>
          <option value="resuelto">Resuelto</option>
        </select>
        <select
          value={filtroTipo}
          onChange={e => setFiltroTipo(e.target.value)}
          className="px-3 py-2 rounded-xl text-sm border outline-none"
          style={{ borderColor: '#e8edf4', color: '#1b365d', backgroundColor: '#fff' }}
        >
          <option value="">Todos los tipos</option>
          {Object.entries(TIPO_LABEL).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <button
          onClick={cargar}
          className="px-3 py-2 rounded-xl text-sm border transition-colors hover:bg-gray-50"
          style={{ borderColor: '#e8edf4', color: '#345fb9' }}
        >
          Actualizar
        </button>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border overflow-hidden shadow-sm" style={{ borderColor: '#e8edf4' }}>
        {cargando ? (
          <div className="p-12 text-center text-sm text-gray-400">Cargando mensajes...</div>
        ) : contactos.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-400">No hay mensajes con los filtros seleccionados.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: '#f8faff' }}>
                  {['Nombre', 'Email', 'Tipo consulta', 'Fecha', 'Estado', 'Acciones'].map(h => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide"
                      style={{ color: '#9aaabf', borderBottom: '1px solid #e8edf4' }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {contactos.map((c) => {
                  const est = ESTADO_CFG[c.estado]
                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-gray-50 transition-colors"
                      style={{ borderBottom: '1px solid #f1f5f9' }}
                    >
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold" style={{ color: '#1b365d' }}>{c.nombre}</p>
                        <p className="text-xs text-gray-400">{c.rut}</p>
                      </td>
                      <td className="px-4 py-3 text-sm" style={{ color: '#1b365d' }}>
                        <a href={`mailto:${c.email}`} className="hover:underline" style={{ color: '#345fb9' }}>
                          {c.email}
                        </a>
                        {c.telefono && <p className="text-xs text-gray-400">{c.telefono}</p>}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {TIPO_LABEL[c.tipo_consulta] ?? c.tipo_consulta}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                        {fmtFecha(c.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${est.cls}`}>
                          {est.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setDetalle(c)}
                            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors hover:opacity-80"
                            style={{ backgroundColor: '#eff6ff', color: '#345fb9' }}
                          >
                            Ver detalle
                          </button>
                          <select
                            value={c.estado}
                            onChange={e => cambiarEstado(c.id, e.target.value as Contacto['estado'])}
                            disabled={actualizando === c.id}
                            className="text-xs border rounded-lg px-2 py-1.5 outline-none disabled:opacity-50"
                            style={{ borderColor: '#e8edf4', color: '#1b365d' }}
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="en_gestion">En gestión</option>
                            <option value="resuelto">Resuelto</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal detalle */}
      {detalle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
          onClick={() => setDetalle(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div
              className="flex items-center justify-between px-6 py-4 sticky top-0 bg-white"
              style={{ borderBottom: '1px solid #e8edf4' }}
            >
              <h2 className="font-bold text-base" style={{ color: '#1b365d' }}>Detalle del mensaje</h2>
              <button
                onClick={() => setDetalle(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-gray-100"
                aria-label="Cerrar"
              >
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal body */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: '#9aaabf' }}>Nombre</p>
                  <p className="text-sm font-semibold" style={{ color: '#1b365d' }}>{detalle.nombre}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: '#9aaabf' }}>RUT</p>
                  <p className="text-sm font-semibold" style={{ color: '#1b365d' }}>{detalle.rut}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: '#9aaabf' }}>Email</p>
                  <a href={`mailto:${detalle.email}`} className="text-sm font-semibold hover:underline" style={{ color: '#345fb9' }}>
                    {detalle.email}
                  </a>
                </div>
                {detalle.telefono && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: '#9aaabf' }}>Teléfono</p>
                    <p className="text-sm font-semibold" style={{ color: '#1b365d' }}>{detalle.telefono}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: '#9aaabf' }}>Tipo consulta</p>
                  <p className="text-sm font-semibold" style={{ color: '#1b365d' }}>{TIPO_LABEL[detalle.tipo_consulta] ?? detalle.tipo_consulta}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: '#9aaabf' }}>Fecha</p>
                  <p className="text-sm" style={{ color: '#1b365d' }}>{fmtFecha(detalle.created_at)}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9aaabf' }}>Mensaje</p>
                <div
                  className="rounded-xl p-4 text-sm leading-relaxed"
                  style={{ backgroundColor: '#f8fafc', border: '1px solid #e8edf4', color: '#1b365d' }}
                >
                  {detalle.mensaje}
                </div>
              </div>

              {/* Cambiar estado desde modal */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9aaabf' }}>Estado</p>
                <div className="flex gap-2">
                  {(['pendiente', 'en_gestion', 'resuelto'] as const).map((e) => {
                    const cfg = ESTADO_CFG[e]
                    const isActive = detalle.estado === e
                    return (
                      <button
                        key={e}
                        onClick={() => cambiarEstado(detalle.id, e)}
                        disabled={isActive || actualizando === detalle.id}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all disabled:cursor-default ${
                          isActive ? cfg.cls : 'border-gray-200 text-gray-400 hover:border-gray-300'
                        }`}
                      >
                        {cfg.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <button
                onClick={() => setDetalle(null)}
                className="w-full py-2.5 rounded-xl text-sm font-semibold transition-colors hover:bg-gray-50"
                style={{ border: '1px solid #e8edf4', color: '#6b7280' }}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
