'use client'

// Formulario editable de perfil del asegurado

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { SistemaSalud } from '@/types/seguros'

interface Props {
  perfil: {
    id: string
    nombre: string | null
    apellido: string | null
    telefono: string | null
    sistema_salud: SistemaSalud | null
    rut: string | null
  }
  email: string
}

const SISTEMA_SALUD_OPCIONES: { value: SistemaSalud; label: string }[] = [
  { value: 'fonasa', label: 'FONASA'                  },
  { value: 'isapre', label: 'Isapre'                  },
  { value: 'ambos',  label: 'FONASA + Isapre (ambos)' },
]

export default function PerfilForm({ perfil, email }: Props) {
  const [nombre, setNombre]           = useState(perfil.nombre ?? '')
  const [apellido, setApellido]       = useState(perfil.apellido ?? '')
  const [telefono, setTelefono]       = useState(perfil.telefono ?? '')
  const [sistemaSalud, setSistemaSalud] = useState<SistemaSalud | ''>(perfil.sistema_salud ?? '')

  const [guardando, setGuardando] = useState(false)
  const [exito, setExito]         = useState(false)
  const [error, setError]         = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setExito(false)
    setGuardando(true)

    const supabase = createClient()

    const { error: errDb } = await supabase
      .from('perfiles')
      .update({
        nombre:       nombre.trim() || null,
        apellido:     apellido.trim() || null,
        telefono:     telefono.trim() || null,
        sistema_salud: sistemaSalud || null,
      })
      .eq('id', perfil.id)

    if (errDb) {
      setError('No se pudo guardar. Inténtalo de nuevo.')
    } else {
      setExito(true)
      setTimeout(() => setExito(false), 4000)
    }
    setGuardando(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Email — solo lectura */}
      <div>
        <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
          Correo electrónico
        </label>
        <input
          type="email"
          value={email}
          readOnly
          className="w-full px-4 py-3 rounded-xl border text-sm bg-gray-50 cursor-not-allowed"
          style={{ borderColor: '#e8edf4', color: '#9aaabf' }}
        />
        <p className="text-xs text-gray-400 mt-1">El email no se puede modificar.</p>
      </div>

      {/* RUT — solo lectura */}
      {perfil.rut && (
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
            RUT
          </label>
          <input
            type="text"
            value={perfil.rut}
            readOnly
            className="w-full px-4 py-3 rounded-xl border text-sm bg-gray-50 cursor-not-allowed"
            style={{ borderColor: '#e8edf4', color: '#9aaabf' }}
          />
          <p className="text-xs text-gray-400 mt-1">El RUT no se puede modificar.</p>
        </div>
      )}

      {/* Nombre y apellido */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
            Nombre
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Juan"
            className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
            style={{ borderColor: '#e8edf4', color: '#1b365d' }}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
            Apellido
          </label>
          <input
            type="text"
            value={apellido}
            onChange={(e) => setApellido(e.target.value)}
            placeholder="Pérez"
            className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
            style={{ borderColor: '#e8edf4', color: '#1b365d' }}
          />
        </div>
      </div>

      {/* Teléfono */}
      <div>
        <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
          Teléfono
        </label>
        <input
          type="tel"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          placeholder="+56 9 1234 5678"
          className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
          style={{ borderColor: '#e8edf4', color: '#1b365d' }}
        />
      </div>

      {/* Sistema de salud */}
      <div>
        <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
          Sistema de salud
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {SISTEMA_SALUD_OPCIONES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setSistemaSalud(value)}
              className="text-center px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all"
              style={
                sistemaSalud === value
                  ? { borderColor: '#345fb9', backgroundColor: '#eff4fb', color: '#345fb9' }
                  : { borderColor: '#e8edf4', color: '#5a6e8a' }
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Feedback */}
      {exito && (
        <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-xl px-4 py-3 border border-green-200">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4.5 12.75l6 6 9-13.5" />
          </svg>
          Datos guardados correctamente.
        </div>
      )}
      {error && (
        <div className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3 border border-red-100">
          {error}
        </div>
      )}

      {/* Botón */}
      <button
        type="submit"
        disabled={guardando}
        className="w-full sm:w-auto px-8 py-3 rounded-xl font-semibold text-white text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
        style={{ backgroundColor: '#a6bf00' }}
      >
        {guardando ? 'Guardando...' : 'Guardar cambios'}
      </button>
    </form>
  )
}
