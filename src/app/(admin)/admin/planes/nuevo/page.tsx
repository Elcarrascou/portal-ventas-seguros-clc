'use client'
// Formulario para crear un nuevo plan
// URL: /admin/planes/nuevo

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

type ProductoOpcion = {
  id: string
  nombre: string
}

export default function NuevoPlanPage() {
  const router = useRouter()

  // Productos disponibles para seleccionar
  const [productos, setProductos] = useState<ProductoOpcion[]>([])

  // Campos del formulario
  const [productoId, setProductoId]   = useState('')
  const [nombre, setNombre]           = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [precioUf, setPrecioUf]       = useState('')
  const [orden, setOrden]             = useState('1')
  const [activo, setActivo]           = useState(true)
  const [coberturas, setCoberturas]   = useState<string[]>([''])

  // Estado UI
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  // Cargar productos al montar
  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('productos')
      .select('id, nombre')
      .order('nombre', { ascending: true })
      .then(({ data }) => {
        const lista = (data ?? []) as ProductoOpcion[]
        setProductos(lista)
        if (lista.length > 0) setProductoId(lista[0].id)
      })
  }, [])

  // Manejo del array de coberturas
  function agregarCobertura() {
    setCoberturas((prev) => [...prev, ''])
  }

  function eliminarCobertura(idx: number) {
    setCoberturas((prev) => prev.filter((_, i) => i !== idx))
  }

  function actualizarCobertura(idx: number, valor: string) {
    setCoberturas((prev) => prev.map((c, i) => (i === idx ? valor : c)))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!productoId) { setError('Selecciona un producto'); return }
    if (!precioUf || isNaN(parseFloat(precioUf))) { setError('Precio UF inválido'); return }

    setLoading(true)
    const supabase = createClient()

    // Filtrar coberturas vacías
    const coberturasFiltradas = coberturas.map((c) => c.trim()).filter(Boolean)

    const { error: sbError } = await supabase.from('planes').insert({
      producto_id:  productoId,
      nombre:       nombre.trim(),
      descripcion:  descripcion.trim() || null,
      precio_uf:    parseFloat(parseFloat(precioUf).toFixed(2)),
      orden:        parseInt(orden, 10) || 1,
      activo,
      coberturas:   coberturasFiltradas,
    })

    setLoading(false)

    if (sbError) {
      setError(sbError.message)
      return
    }

    router.push('/admin/planes')
  }

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200'
  const selectClass =
    'w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-200'

  return (
    <div className="max-w-xl">
      {/* Encabezado */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin/planes"
          className="w-9 h-9 rounded-xl flex items-center justify-center border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Nuevo Plan</h1>
          <p className="text-sm text-gray-500 mt-0.5">Agregar un plan a un producto existente</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Bloque — Producto y datos del plan */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Datos del plan</h2>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Producto</label>
            <select
              value={productoId}
              onChange={(e) => setProductoId(e.target.value)}
              required
              className={selectClass}
            >
              {productos.length === 0 && (
                <option value="" disabled>Cargando productos...</option>
              )}
              {productos.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Nombre del plan</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              placeholder="Ej: Plan Básico, Plan Plus..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Descripción</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Precio (UF)</label>
              <input
                type="number"
                value={precioUf}
                onChange={(e) => setPrecioUf(e.target.value)}
                required
                min="0"
                step="0.01"
                placeholder="1.50"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Orden</label>
              <input
                type="number"
                value={orden}
                onChange={(e) => setOrden(e.target.value)}
                min="1"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Bloque — Coberturas dinámicas */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Coberturas</h2>
            <button
              type="button"
              onClick={agregarCobertura}
              className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Agregar
            </button>
          </div>

          {coberturas.length === 0 && (
            <p className="text-xs text-gray-400">
              Sin coberturas. Haz clic en &ldquo;Agregar&rdquo; para añadir una.
            </p>
          )}

          <div className="space-y-2">
            {coberturas.map((cobertura, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={cobertura}
                  onChange={(e) => actualizarCobertura(idx, e.target.value)}
                  placeholder={`Cobertura ${idx + 1}`}
                  className="flex-1 px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
                <button
                  type="button"
                  onClick={() => eliminarCobertura(idx)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                  aria-label="Eliminar cobertura"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Bloque — Estado */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={activo}
              onChange={(e) => setActivo(e.target.checked)}
              className="w-4 h-4 accent-blue-600"
            />
            <span className="text-sm font-medium" style={{ color: '#1b365d' }}>
              Plan activo (visible en cotizador)
            </span>
          </label>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Acciones */}
        <div className="flex gap-3">
          <Link
            href="/admin/planes"
            className="flex-1 text-center px-4 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-50"
            style={{ backgroundColor: '#a6bf00' }}
          >
            {loading ? 'Creando...' : 'Crear Plan'}
          </button>
        </div>
      </form>
    </div>
  )
}
