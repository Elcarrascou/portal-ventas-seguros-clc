'use client'
// Formulario para crear un nuevo ejecutivo
// URL: /admin/ejecutivos/nuevo

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { validateRut, formatRut } from '@/lib/utils/rut'

type Rol = { id: string; nombre: string; descripcion: string | null }

export default function NuevoEjecutivoPage() {
  const router   = useRouter()
  const [roles, setRoles]             = useState<Rol[]>([])
  const [nombre, setNombre]           = useState('')
  const [apellido, setApellido]       = useState('')
  const [rut, setRut]                 = useState('')
  const [rutError, setRutError]       = useState('')
  const [email, setEmail]             = useState('')
  const [telefono, setTelefono]       = useState('')
  const [rolId, setRolId]             = useState('')
  const [password, setPassword]       = useState('')
  const [error, setError]             = useState('')
  const [loading, setLoading]         = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.from('roles').select('id, nombre, descripcion').then(({ data }) => {
      setRoles((data ?? []) as Rol[])
    })
  }, [])

  function handleRutChange(v: string) {
    setRut(formatRut(v))
    setRutError('')
  }

  function handleRutBlur() {
    if (rut && !validateRut(rut)) setRutError('RUT inválido')
  }

  const ROL_LABEL: Record<string, string> = {
    administrador: 'Administrador',
    ejecutivo:     'Ejecutivo',
    correccion:    'Corrección',
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!validateRut(rut)) { setError('RUT inválido'); return }
    if (!rolId) { setError('Selecciona un rol'); return }
    if (password.length < 8) { setError('La contraseña debe tener mínimo 8 caracteres'); return }

    setLoading(true)
    const res = await fetch('/api/admin/ejecutivos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, apellido, rut, email, telefono, rol_id: rolId, password }),
    })
    const json = await res.json() as { error?: string }
    setLoading(false)

    if (!res.ok) { setError(json.error ?? 'Error al crear ejecutivo'); return }
    router.push('/admin/ejecutivos?success=1')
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
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Nuevo Ejecutivo</h1>
          <p className="text-sm text-gray-500 mt-0.5">Crear cuenta de acceso para un ejecutivo</p>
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
            <label className="block text-xs font-medium text-gray-600 mb-1.5">RUT</label>
            <input type="text" value={rut} onChange={e => handleRutChange(e.target.value)} onBlur={handleRutBlur}
              placeholder="12.345.678-9"
              className={`w-full px-3.5 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 ${rutError ? 'border-red-400' : 'border-gray-200 focus:ring-blue-200'}`} />
            {rutError && <p className="text-xs text-red-500 mt-1">{rutError}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Teléfono</label>
            <input type="tel" value={telefono} onChange={e => setTelefono(e.target.value)}
              placeholder="+56 9 1234 5678"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-sm font-semibold" style={{ color: '#1b365d' }}>Rol y acceso</h2>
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
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Contraseña temporal</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
              minLength={8} placeholder="Mínimo 8 caracteres"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200" />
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
            {loading ? 'Creando...' : 'Crear Ejecutivo'}
          </button>
        </div>
      </form>
    </div>
  )
}
