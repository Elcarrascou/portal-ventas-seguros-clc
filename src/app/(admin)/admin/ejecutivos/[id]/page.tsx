'use client'
// Formulario para editar un ejecutivo existente
// URL: /admin/ejecutivos/[id]

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

type Rol = { id: string; nombre: string; descripcion: string | null }

const ROL_LABEL: Record<string, string> = {
  administrador: 'Administrador',
  ejecutivo:     'Ejecutivo',
  correccion:    'Corrección',
}

export default function EditarEjecutivoPage() {
  const router = useRouter()
  const params = useParams()
  const id     = params.id as string

  const [roles, setRoles]           = useState<Rol[]>([])
  const [nombre, setNombre]         = useState('')
  const [apellido, setApellido]     = useState('')
  const [email, setEmail]           = useState('')
  const [telefono, setTelefono]     = useState('')
  const [rolId, setRolId]           = useState('')
  const [activo, setActivo]         = useState(true)
  const [cargando, setCargando]     = useState(true)
  const [error, setError]           = useState('')
  const [loading, setLoading]       = useState(false)

  useEffect(() => {
    const supabase = createClient()
    async function cargar() {
      const [{ data: ej }, { data: rls }] = await Promise.all([
        supabase.from('ejecutivos').select('*').eq('id', id).single(),
        supabase.from('roles').select('id, nombre, descripcion'),
      ])
      if (ej) {
        setNombre(ej.nombre ?? '')
        setApellido(ej.apellido ?? '')
        setEmail(ej.email ?? '')
        setTelefono(ej.telefono ?? '')
        setRolId(ej.rol_id ?? '')
        setActivo(ej.activo ?? true)
      }
      setRoles((rls ?? []) as Rol[])
      setCargando(false)
    }
    cargar()
  }, [id])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const res = await fetch('/api/admin/ejecutivos', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, nombre, apellido, telefono, rol_id: rolId, activo }),
    })
    const json = await res.json() as { error?: string }
    setLoading(false)

    if (!res.ok) { setError(json.error ?? 'Error al guardar'); return }
    router.push('/admin/ejecutivos')
  }

  if (cargando) {
    return (
      <div className="flex items-center justify-center min-h-48">
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: '#345fb9', borderTopColor: 'transparent' }} />
      </div>
    )
  }

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/ejecutivos"
          className="w-9 h-9 rounded-xl flex items-center justify-center border border-gray-200 hover:bg-gray-50 transition-colors">
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Editar Ejecutivo</h1>
          <p className="text-sm text-gray-500 mt-0.5">{email}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Datos personales</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Nombre</label>
              <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} required
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Apellido</label>
              <input type="text" value={apellido} onChange={e => setApellido(e.target.value)} required
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Email</label>
            <input type="email" value={email} disabled
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-400 cursor-not-allowed" />
            <p className="text-xs text-gray-400 mt-1">El email no se puede modificar.</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Teléfono</label>
            <input type="tel" value={telefono} onChange={e => setTelefono(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Rol y estado</h2>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Rol</label>
            <div className="space-y-2">
              {roles.map((r) => (
                <label key={r.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  rolId === r.id ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input type="radio" name="rol" value={r.id} checked={rolId === r.id}
                    onChange={() => setRolId(r.id)} className="accent-blue-600" />
                  <div>
                    <p className="text-sm font-medium" style={{ color: '#1b365d' }}>
                      {ROL_LABEL[r.nombre] ?? r.nombre}
                    </p>
                    {r.descripcion && <p className="text-xs text-gray-400">{r.descripcion}</p>}
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={activo} onChange={e => setActivo(e.target.checked)}
                className="w-4 h-4 accent-blue-600" />
              <span className="text-sm font-medium" style={{ color: '#1b365d' }}>Ejecutivo activo</span>
            </label>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <Link href="/admin/ejecutivos"
            className="flex-1 text-center px-4 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            Cancelar
          </Link>
          <button type="submit" disabled={loading}
            className="flex-1 px-4 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-50"
            style={{ backgroundColor: '#a6bf00' }}>
            {loading ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  )
}
