'use client'
// Componente cliente para edición inline de parámetros de productos
// Agrupa por producto, edición de valor por fila con botón Guardar individual

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type ParametroRow = {
  id: string
  producto_id: string
  clave: string
  valor: string
  tipo_valor: string
  descripcion: string | null
  updated_at: string
  producto: { nombre: string } | null
}

interface RowState {
  valor: string
  editando: boolean
  guardando: boolean
  error: string
  updated_at: string
}

interface Props {
  initialData: ParametroRow[]
}

function formatFecha(iso: string): string {
  return new Date(iso).toLocaleString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function ParametrosClient({ initialData }: Props) {
  // Estado por fila: id -> RowState
  const [rows, setRows] = useState<Record<string, RowState>>(() => {
    const map: Record<string, RowState> = {}
    initialData.forEach((p) => {
      map[p.id] = {
        valor:      p.valor,
        editando:   false,
        guardando:  false,
        error:      '',
        updated_at: p.updated_at,
      }
    })
    return map
  })

  function actualizarRow(id: string, patch: Partial<RowState>) {
    setRows((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }))
  }

  function handleEditar(id: string) {
    actualizarRow(id, { editando: true, error: '' })
  }

  function handleCambiarValor(id: string, valor: string) {
    actualizarRow(id, { valor })
  }

  async function handleGuardar(id: string) {
    actualizarRow(id, { guardando: true, error: '' })

    const supabase = createClient()
    const { data, error: err } = await supabase
      .from('parametros_producto')
      .update({ valor: rows[id].valor })
      .eq('id', id)
      .select('updated_at')
      .single()

    if (err || !data) {
      actualizarRow(id, {
        guardando: false,
        error: err?.message ?? 'Error al guardar',
      })
      return
    }

    actualizarRow(id, {
      guardando:  false,
      editando:   false,
      error:      '',
      updated_at: (data as { updated_at: string }).updated_at,
    })
  }

  function handleCancelar(id: string, valorOriginal: string) {
    actualizarRow(id, { editando: false, valor: valorOriginal, error: '' })
  }

  // Agrupar por producto
  const grupos = initialData.reduce<Record<string, ParametroRow[]>>((acc, p) => {
    const nombreProducto = p.producto?.nombre ?? 'Sin producto'
    if (!acc[nombreProducto]) acc[nombreProducto] = []
    acc[nombreProducto].push(p)
    return acc
  }, {})

  const nombresProductos = Object.keys(grupos).sort()

  if (initialData.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
        <p className="text-gray-400 text-sm">No hay parámetros configurados.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {nombresProductos.map((nombreProducto) => {
        const params = grupos[nombreProducto]
        return (
          <div key={nombreProducto} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Encabezado del grupo */}
            <div className="px-5 py-4 border-b border-gray-100" style={{ backgroundColor: '#f8faff' }}>
              <h2 className="text-sm font-bold" style={{ color: '#1b365d' }}>
                {nombreProducto}
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">{params.length} parámetro{params.length !== 1 ? 's' : ''}</p>
            </div>

            {/* Tabla */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ backgroundColor: '#f8faff' }}>
                    {['Clave', 'Valor', 'Tipo', 'Descripción', 'Actualizado', 'Acción'].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {params.map((p) => {
                    const row = rows[p.id]
                    if (!row) return null
                    return (
                      <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                        {/* Clave */}
                        <td className="px-4 py-3">
                          <code
                            className="text-xs font-mono px-2 py-0.5 rounded"
                            style={{ backgroundColor: '#e8edf4', color: '#1b365d' }}
                          >
                            {p.clave}
                          </code>
                        </td>

                        {/* Valor (editable inline) */}
                        <td className="px-4 py-3 min-w-[140px]">
                          {row.editando ? (
                            <input
                              type="text"
                              value={row.valor}
                              onChange={(e) => handleCambiarValor(p.id, e.target.value)}
                              autoFocus
                              className="w-full px-2.5 py-1.5 text-sm border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleEditar(p.id)}
                              title="Clic para editar"
                              className="text-left text-sm text-gray-700 hover:text-blue-700 hover:underline cursor-text px-1 py-0.5 rounded transition-colors w-full"
                            >
                              {row.valor || <span className="text-gray-400 italic">vacío</span>}
                            </button>
                          )}
                          {row.error && (
                            <p className="text-xs text-red-500 mt-1">{row.error}</p>
                          )}
                        </td>

                        {/* Tipo */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className="text-xs font-medium px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: '#dce8f5', color: '#345fb9' }}
                          >
                            {p.tipo_valor}
                          </span>
                        </td>

                        {/* Descripción */}
                        <td className="px-4 py-3 text-xs text-gray-500 max-w-xs truncate">
                          {p.descripcion ?? '—'}
                        </td>

                        {/* Actualizado */}
                        <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                          {formatFecha(row.updated_at)}
                        </td>

                        {/* Acción */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          {row.editando ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleGuardar(p.id)}
                                disabled={row.guardando}
                                className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white hover:opacity-90 transition-opacity disabled:opacity-50"
                                style={{ backgroundColor: '#a6bf00' }}
                              >
                                {row.guardando ? 'Guardando…' : 'Guardar'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCancelar(p.id, p.valor)}
                                disabled={row.guardando}
                                className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-50"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleEditar(p.id)}
                              className="text-xs font-semibold hover:underline"
                              style={{ color: '#345fb9' }}
                            >
                              Editar
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}
    </div>
  )
}
