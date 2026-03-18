'use client'
// Formulario para editar un plan existente
// URL: /admin/planes/[id]/editar

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

type Producto = { id: string; nombre: string }

export default function EditarPlanPage() {
  const router = useRouter()
  const params = useParams()
  const id     = params.id as string

  // Datos del plan
  const [productoId, setProductoId]     = useState('')
  const [nombre, setNombre]             = useState('')
  const [descripcion, setDescripcion]   = useState('')
  const [precioUf, setPrecioUf]         = useState('')
  const [orden, setOrden]               = useState('')
  const [activo, setActivo]             = useState(true)
  const [coberturas, setCoberturas]     = useState<string[]>([''])

  // Auxiliares
  const [productos, setProductos]       = useState<Producto[]>([])
  const [cargando, setCargando]         = useState(true)
  const [loading, setLoading]           = useState(false)
  const [error, setError]               = useState('')

  useEffect(() => {
    const supabase = createClient()

    async function cargar() {
      const [{ data: plan }, { data: prods }] = await Promise.all([
        supabase
          .from('planes')
          .select('id, nombre, descripcion, precio_uf, orden, activo, coberturas, producto_id')
          .eq('id', id)
          .single(),
        supabase
          .from('productos')
          .select('id, nombre')
          .order('nombre'),
      ])

      if (plan) {
        setProductoId(plan.producto_id ?? '')
        setNombre(plan.nombre ?? '')
        setDescripcion(plan.descripcion ?? '')
        setPrecioUf(plan.precio_uf?.toString() ?? '')
        setOrden(plan.orden?.toString() ?? '')
        setActivo(plan.activo ?? true)
        const cobs: string[] = Array.isArray(plan.coberturas) ? plan.coberturas as string[] : []
        setCoberturas(cobs.length > 0 ? cobs : [''])
      }
      setProductos((prods ?? []) as Producto[])
      setCargando(false)
    }

    cargar()
  }, [id])

  // --- Coberturas (array dinámico) ---
  function agregarCobertura() {
    setCoberturas((prev) => [...prev, ''])
  }

  function actualizarCobertura(index: number, valor: string) {
    setCoberturas((prev) => prev.map((c, i) => (i === index ? valor : c)))
  }

  function eliminarCobertura(index: number) {
    setCoberturas((prev) => prev.filter((_, i) => i !== index))
  }

  // --- Guardar ---
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()
    const coberturasLimpias = coberturas.filter((c) => c.trim() !== '')

    const { error: err } = await supabase
      .from('planes')
      .update({
        nombre:       nombre.trim(),
        descripcion:  descripcion.trim() || null,
        precio_uf:    parseFloat(precioUf),
        orden:        parseInt(orden, 10) || 0,
        activo,
        coberturas:   coberturasLimpias,
      })
      .eq('id', id)

    setLoading(false)

    if (err) {
      setError(err.message)
      return
    }

    router.push('/admin/planes')
  }

  if (cargando) {
    return (
      <div className="flex items-center justify-center min-h-48">
        <div
          className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: '#345fb9', borderTopColor: 'transparent' }}
        />
      </div>
    )
  }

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
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Editar Plan</h1>
          <p className="text-sm text-gray-500 mt-0.5">{nombre}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Producto (solo lectura) */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Producto asociado</h2>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Producto</label>
            <select
              value={productoId}
              disabled
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-400 cursor-not-allowed"
            >
              <option value="">— Sin producto —</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1">El producto no se puede cambiar una vez creado el plan.</p>
          </div>
        </div>

        {/* Datos del plan */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Datos del plan</h2>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Nombre del plan</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Descripción</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Precio (UF)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={precioUf}
                onChange={(e) => setPrecioUf(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Orden de visualización</label>
              <input
                type="number"
                min="0"
                value={orden}
                onChange={(e) => setOrden(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={activo}
                onChange={(e) => setActivo(e.target.checked)}
                className="w-4 h-4 accent-blue-600"
              />
              <span className="text-sm font-medium" style={{ color: '#1b365d' }}>Plan activo</span>
            </label>
          </div>
        </div>

        {/* Coberturas dinámicas */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Coberturas del plan</h2>
            <button
              type="button"
              onClick={agregarCobertura}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity text-white"
              style={{ backgroundColor: '#345fb9' }}
            >
              + Agregar
            </button>
          </div>

          {coberturas.length === 0 && (
            <p className="text-xs text-gray-400">Sin coberturas. Haz clic en &quot;Agregar&quot; para añadir.</p>
          )}

          <div className="space-y-2">
            {coberturas.map((cob, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  value={cob}
                  onChange={(e) => actualizarCobertura(index, e.target.value)}
                  placeholder={`Cobertura ${index + 1}`}
                  className="flex-1 px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
                <button
                  type="button"
                  onClick={() => eliminarCobertura(index)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors flex-shrink-0"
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
            {loading ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  )
}
