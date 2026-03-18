'use client'
// Acordeón de planes agrupados por producto

import { useState } from 'react'
import Link from 'next/link'

export type PlanRow = {
  id: string
  nombre: string
  precio_uf: number
  activo: boolean
  orden: number
}

export type GrupoProducto = {
  productoId: string
  productoNombre: string
  planes: PlanRow[]
}

export default function PlanesAcordeon({ grupos }: { grupos: GrupoProducto[] }) {
  // Todos los grupos empiezan abiertos
  const [abiertos, setAbiertos] = useState<Set<string>>(
    () => new Set(grupos.map((g) => g.productoId))
  )

  function toggleGrupo(id: string) {
    setAbiertos((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <div className="space-y-3">
      {grupos.map((grupo) => {
        const abierto = abiertos.has(grupo.productoId)

        return (
          <div
            key={grupo.productoId}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
          >
            {/* Cabecera del grupo */}
            <button
              type="button"
              onClick={() => toggleGrupo(grupo.productoId)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>
                  {grupo.productoNombre}
                </h2>
                <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: '#e8edf4', color: '#345fb9' }}>
                  {grupo.planes.length} {grupo.planes.length === 1 ? 'plan' : 'planes'}
                </span>
              </div>
              <svg
                className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${abierto ? 'rotate-180' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Contenido del acordeón */}
            {abierto && (
              <div className="border-t border-gray-100">
                {grupo.planes.length === 0 ? (
                  <div className="px-5 py-6 text-center">
                    <p className="text-gray-400 text-sm">No hay planes para este producto.</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-50">
                    {grupo.planes.map((plan) => (
                      <li
                        key={plan.id}
                        className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50/40 transition-colors"
                      >
                        {/* Info del plan */}
                        <div className="flex items-center gap-4 min-w-0">
                          {/* Indicador de orden */}
                          <span className="text-xs text-gray-400 w-5 text-right shrink-0">
                            {plan.orden}
                          </span>

                          {/* Nombre */}
                          <p className="text-sm font-medium truncate" style={{ color: '#1b365d' }}>
                            {plan.nombre}
                          </p>

                          {/* Precio */}
                          <span className="text-xs text-gray-500 whitespace-nowrap">
                            {plan.precio_uf.toFixed(2)} UF
                          </span>

                          {/* Badge activo */}
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
                              plan.activo
                                ? 'bg-green-50 text-green-700'
                                : 'bg-gray-100 text-gray-400'
                            }`}
                          >
                            {plan.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </div>

                        {/* Acciones */}
                        <div className="flex items-center gap-3 shrink-0 ml-4">
                          <Link
                            href={`/admin/planes/${plan.id}/editar`}
                            className="text-xs font-semibold hover:underline"
                            style={{ color: '#345fb9' }}
                          >
                            Editar
                          </Link>
                          <span className="text-gray-300">|</span>
                          <Link
                            href={`/admin/planes/${plan.id}/coberturas`}
                            className="text-xs font-semibold hover:underline"
                            style={{ color: '#4a75b3' }}
                          >
                            Coberturas
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
