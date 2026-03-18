'use client'

// Formulario para solicitar una nueva carga familiar
// URL: /portal/cargas/nueva

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { formatRut, validateRut } from '@/lib/utils/rut'

interface Contrato {
  id: string
  numero_poliza: string
  cotizacion: { producto: { nombre: string } } | null
}

type TipoCarga = 'conyuge' | 'hijo'

export default function NuevaCargaPage() {
  const router = useRouter()

  const [userId, setUserId]       = useState<string | null>(null)
  const [contratos, setContratos] = useState<Contrato[]>([])
  const [cargando, setCargando]   = useState(true)

  // Campos del formulario
  const [contratoId, setContratoId]           = useState('')
  const [tipoCarga, setTipoCarga]             = useState<TipoCarga>('conyuge')
  const [nombre, setNombre]                   = useState('')
  const [apellido, setApellido]               = useState('')
  const [rut, setRut]                         = useState('')
  const [rutError, setRutError]               = useState('')
  const [fechaNacimiento, setFechaNacimiento] = useState('')

  // Estado de envío
  const [enviando, setEnviando] = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const [exito, setExito]       = useState(false)

  useEffect(() => {
    async function init() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUserId(user.id)

      const { data } = await supabase
        .from('contratos')
        .select('id, numero_poliza, cotizacion:cotizaciones(producto:productos(nombre))')
        .eq('user_id', user.id)
        .eq('estado', 'vigente')

      setContratos((data as unknown as Contrato[]) ?? [])
      if (data && data.length === 1) setContratoId(data[0].id)
      setCargando(false)
    }
    init()
  }, [router])

  function handleRutChange(value: string) {
    const formatted = formatRut(value)
    setRut(formatted)
    if (formatted.length > 3) {
      setRutError(validateRut(formatted) ? '' : 'RUT inválido')
    } else {
      setRutError('')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!contratoId || !nombre.trim() || !apellido.trim() || !fechaNacimiento) {
      setError('Completa todos los campos obligatorios.')
      return
    }
    if (!validateRut(rut)) {
      setError('El RUT ingresado no es válido.')
      return
    }

    setEnviando(true)
    const supabase = createClient()

    const { error: errDb } = await supabase.from('solicitudes_carga').insert({
      contrato_id:     contratoId,
      user_id:         userId,
      tipo_carga:      tipoCarga,
      nombre:          nombre.trim(),
      apellido:        apellido.trim(),
      rut:             rut,
      fecha_nacimiento: fechaNacimiento,
      estado:          'pendiente',
    })

    if (errDb) {
      setError(errDb.message ?? 'Error al enviar la solicitud. Intenta nuevamente.')
      setEnviando(false)
      return
    }

    // Notificación al usuario
    await supabase.from('notificaciones').insert({
      user_id: userId,
      tipo:    'carga_actualizada',
      titulo:  'Solicitud de carga enviada',
      mensaje: 'Tu solicitud fue recibida. Un ejecutivo la revisará en 48 horas hábiles.',
      metadata: { url: '/portal/cargas' },
    })

    setExito(true)
    // Redirigir luego de mostrar el mensaje de confirmación
    setTimeout(() => router.push('/portal/cargas?success=1'), 2500)
  }

  if (cargando) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#345fb9', borderTopColor: 'transparent' }} />
      </div>
    )
  }

  // Pantalla de éxito
  if (exito) {
    return (
      <div className="p-6 lg:p-8 max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#f0f7e0' }}
          >
            <svg className="w-8 h-8" style={{ color: '#a6bf00' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h2 className="text-xl font-bold mb-2" style={{ color: '#1b365d' }}>¡Solicitud enviada!</h2>
          <p className="text-sm text-gray-500">
            Tu solicitud fue enviada. Un ejecutivo la revisará en{' '}
            <strong>48 horas hábiles</strong> y recibirás una notificación por email.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
        <Link href="/portal/cargas" className="hover:underline">Mis Cargas</Link>
        <span>›</span>
        <span className="font-medium" style={{ color: '#1b365d' }}>Agregar Carga</span>
      </nav>

      <h1 className="text-2xl font-bold mb-2" style={{ color: '#1b365d' }}>
        Agregar Carga Familiar
      </h1>
      <p className="text-sm text-gray-500 mb-8">
        Puedes incluir a tu cónyuge e hijos como cargas en tu póliza de salud.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Selector de contrato */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
            Póliza <span className="text-red-500">*</span>
          </label>
          {contratos.length === 0 ? (
            <p className="text-sm text-amber-600 bg-amber-50 rounded-xl px-4 py-3">
              No tienes pólizas activas para agregar cargas.
            </p>
          ) : (
            <select
              value={contratoId}
              onChange={(e) => setContratoId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
              style={{ borderColor: '#e8edf4', color: '#1b365d' }}
              required
            >
              <option value="">Selecciona una póliza</option>
              {contratos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.cotizacion?.producto?.nombre ?? 'Seguro'} · Póliza {c.numero_poliza}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Tipo de carga — radio buttons como cards */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: '#1b365d' }}>
            Tipo de carga <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {([
              { value: 'conyuge', label: 'Cónyuge', desc: 'Tu pareja o conviviente civil' },
              { value: 'hijo',    label: 'Hijo/a',  desc: 'Hijo/a hasta 25 años' },
            ] as const).map(({ value, label, desc }) => (
              <button
                key={value}
                type="button"
                onClick={() => setTipoCarga(value)}
                className={`
                  text-left px-4 py-3 rounded-xl border-2 transition-all
                  ${tipoCarga === value
                    ? 'border-clc-primario bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
                style={tipoCarga === value ? { borderColor: '#345fb9' } : {}}
              >
                <p className="text-sm font-semibold" style={{ color: '#1b365d' }}>{label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Nombre y apellido */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
              Nombre <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="María"
              className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
              style={{ borderColor: '#e8edf4', color: '#1b365d' }}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
              Apellido <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              placeholder="González"
              className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
              style={{ borderColor: '#e8edf4', color: '#1b365d' }}
              required
            />
          </div>
        </div>

        {/* RUT */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
            RUT <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={rut}
            onChange={(e) => handleRutChange(e.target.value)}
            placeholder="12.345.678-9"
            maxLength={12}
            className={`w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2 ${rutError ? 'border-red-300' : ''}`}
            style={{ borderColor: rutError ? '#fca5a5' : '#e8edf4', color: '#1b365d' }}
            required
          />
          {rutError && <p className="text-xs text-red-500 mt-1">{rutError}</p>}
        </div>

        {/* Fecha de nacimiento */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
            Fecha de nacimiento <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={fechaNacimiento}
            onChange={(e) => setFechaNacimiento(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
            style={{ borderColor: '#e8edf4', color: '#1b365d' }}
            required
          />
        </div>

        {/* Error */}
        {error && (
          <div className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3 border border-red-100">
            {error}
          </div>
        )}

        {/* Acciones */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={enviando || contratos.length === 0}
            className="flex-1 py-3 rounded-xl font-semibold text-white text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
            style={{ backgroundColor: '#a6bf00' }}
          >
            {enviando ? 'Enviando...' : 'Enviar Solicitud'}
          </button>
          <Link
            href="/portal/cargas"
            className="px-5 py-3 rounded-xl font-medium text-sm border transition-colors hover:bg-gray-50"
            style={{ color: '#5a6e8a', borderColor: '#e8edf4' }}
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  )
}
