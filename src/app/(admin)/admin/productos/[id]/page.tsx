'use client'
// Formulario para crear o editar un producto
// URL: /admin/productos/nuevo  |  /admin/productos/[id]

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { Categoria, SistemaSalud } from '@/types/seguros'

// Genera un slug a partir del nombre del producto
function generarSlug(nombre: string): string {
  return nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export default function ProductoFormPage() {
  const router = useRouter()
  const params = useParams()
  const id     = params.id as string
  const esNuevo = id === 'nuevo'

  // Campos del formulario
  const [nombre, setNombre]                     = useState('')
  const [slug, setSlug]                         = useState('')
  const [descripcion, setDescripcion]           = useState('')
  const [categoria, setCategoria]               = useState<Categoria>('catastrofico')
  const [sistemaSalud, setSistemaSalud]         = useState<SistemaSalud>('ambos')
  const [coberturaMaximaUf, setCoberturaMaximaUf] = useState<string>('')
  const [deducibleUf, setDeducibleUf]           = useState<string>('')
  const [edadMinima, setEdadMinima]             = useState<string>('')
  const [edadMaxima, setEdadMaxima]             = useState<string>('')
  const [activo, setActivo]                     = useState(true)

  // Estado UI
  const [cargando, setCargando] = useState(!esNuevo)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [slugManual, setSlugManual] = useState(false)

  // Cargar datos del producto si es edición
  useEffect(() => {
    if (esNuevo) return
    const supabase = createClient()
    async function cargar() {
      const { data } = await supabase
        .from('productos')
        .select('*')
        .eq('id', id)
        .single()
      if (data) {
        setNombre(data.nombre ?? '')
        setSlug(data.slug ?? '')
        setDescripcion(data.descripcion ?? '')
        setCategoria(data.categoria ?? 'catastrofico')
        setSistemaSalud(data.sistema_salud ?? 'ambos')
        setCoberturaMaximaUf(data.cobertura_maxima_uf != null ? String(data.cobertura_maxima_uf) : '')
        setDeducibleUf(data.deducible_uf != null ? String(data.deducible_uf) : '')
        setEdadMinima(data.edad_minima != null ? String(data.edad_minima) : '')
        setEdadMaxima(data.edad_maxima != null ? String(data.edad_maxima) : '')
        setActivo(data.activo ?? true)
        setSlugManual(true) // no auto-generar slug en edición
      }
      setCargando(false)
    }
    cargar()
  }, [id, esNuevo])

  // Auto-generar slug desde nombre solo en modo creación
  function handleNombreChange(v: string) {
    setNombre(v)
    if (esNuevo && !slugManual) {
      setSlug(generarSlug(v))
    }
  }

  function handleSlugChange(v: string) {
    setSlug(v)
    setSlugManual(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()

    const payload = {
      nombre:             nombre.trim(),
      slug:               slug.trim(),
      descripcion:        descripcion.trim() || null,
      categoria,
      sistema_salud:      sistemaSalud,
      cobertura_maxima_uf: coberturaMaximaUf !== '' ? parseFloat(coberturaMaximaUf) : null,
      deducible_uf:        deducibleUf !== ''       ? parseFloat(deducibleUf)       : null,
      edad_minima:         edadMinima !== ''         ? parseInt(edadMinima, 10)      : null,
      edad_maxima:         edadMaxima !== ''         ? parseInt(edadMaxima, 10)      : null,
      activo,
    }

    let supabaseError: { message: string } | null = null

    if (esNuevo) {
      const { error: err } = await supabase.from('productos').insert(payload)
      supabaseError = err
    } else {
      const { error: err } = await supabase.from('productos').update(payload).eq('id', id)
      supabaseError = err
    }

    setLoading(false)

    if (supabaseError) {
      setError(supabaseError.message)
      return
    }

    router.push('/admin/productos')
  }

  // Clase base para inputs
  const inputClass =
    'w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200'
  const selectClass =
    'w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-200'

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
          href="/admin/productos"
          className="w-9 h-9 rounded-xl flex items-center justify-center border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>
            {esNuevo ? 'Nuevo Producto' : 'Editar Producto'}
          </h1>
          {!esNuevo && (
            <p className="text-sm text-gray-500 mt-0.5">{nombre}</p>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Bloque — Información básica */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Información básica</h2>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Nombre</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => handleNombreChange(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              required
              className={inputClass}
              placeholder="vive-clc-fonasa"
            />
            {esNuevo && !slugManual && (
              <p className="text-xs text-gray-400 mt-1">Se genera automáticamente desde el nombre.</p>
            )}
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
        </div>

        {/* Bloque — Clasificación */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Clasificación</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Categoría</label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as Categoria)}
                className={selectClass}
              >
                <option value="catastrofico">Catastrófico</option>
                <option value="accidentes">Accidentes</option>
                <option value="especifico">Específico</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Sistema de Salud</label>
              <select
                value={sistemaSalud}
                onChange={(e) => setSistemaSalud(e.target.value as SistemaSalud)}
                className={selectClass}
              >
                <option value="fonasa">FONASA</option>
                <option value="isapre">Isapre</option>
                <option value="ambos">Ambos</option>
              </select>
            </div>
          </div>
        </div>

        {/* Bloque — Parámetros de cobertura */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Parámetros de cobertura</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Cobertura máxima (UF)</label>
              <input
                type="number"
                value={coberturaMaximaUf}
                onChange={(e) => setCoberturaMaximaUf(e.target.value)}
                min="0"
                step="0.01"
                className={inputClass}
                placeholder="5000"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Deducible (UF)</label>
              <input
                type="number"
                value={deducibleUf}
                onChange={(e) => setDeducibleUf(e.target.value)}
                min="0"
                step="0.01"
                className={inputClass}
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Edad mínima</label>
              <input
                type="number"
                value={edadMinima}
                onChange={(e) => setEdadMinima(e.target.value)}
                min="0"
                max="120"
                className={inputClass}
                placeholder="18"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Edad máxima</label>
              <input
                type="number"
                value={edadMaxima}
                onChange={(e) => setEdadMaxima(e.target.value)}
                min="0"
                max="120"
                className={inputClass}
                placeholder="65"
              />
            </div>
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
              Producto activo (visible en el portal)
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
            href="/admin/productos"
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
            {loading
              ? 'Guardando...'
              : esNuevo
                ? 'Crear Producto'
                : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  )
}
