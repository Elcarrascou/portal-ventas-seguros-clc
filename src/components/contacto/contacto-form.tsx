'use client'
// Formulario de contacto — inserta en tabla 'contactos' de Supabase

import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatRut, validateRut } from '@/lib/utils/rut'

interface FormState {
  nombre: string
  rut: string
  email: string
  telefono: string
  tipoConsulta: string
  mensaje: string
}

type Campo = keyof FormState

const TIPOS_CONSULTA = [
  { value: 'cotizar',    label: 'Quiero cotizar un seguro' },
  { value: 'poliza',     label: 'Tengo una póliza vigente' },
  { value: 'reembolso',  label: 'Consulta sobre reembolso' },
  { value: 'siniestro',  label: 'Consulta sobre siniestro' },
  { value: 'otra',       label: 'Otra consulta' },
] as const

const INICIAL: FormState = {
  nombre: '', rut: '', email: '', telefono: '', tipoConsulta: '', mensaje: '',
}

function validar(f: FormState): Partial<Record<Campo, string>> {
  const e: Partial<Record<Campo, string>> = {}
  if (!f.nombre.trim())              e.nombre       = 'Ingresa tu nombre completo'
  if (!f.rut)                        e.rut          = 'Ingresa tu RUT'
  else if (!validateRut(f.rut))      e.rut          = 'El RUT no es válido'
  if (!f.email)                      e.email        = 'Ingresa tu email'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Email sin formato válido'
  if (!f.tipoConsulta)               e.tipoConsulta = 'Selecciona el tipo de consulta'
  if (!f.mensaje.trim())             e.mensaje      = 'Escribe tu mensaje'
  else if (f.mensaje.trim().length < 20) e.mensaje  = 'El mensaje debe tener al menos 20 caracteres'
  return e
}

export default function ContactoForm() {
  const [form, setForm]           = useState<FormState>(INICIAL)
  const [errores, setErrores]     = useState<Partial<Record<Campo, string>>>({})
  const [enviando, setEnviando]   = useState(false)
  const [enviado, setEnviado]     = useState(false)
  const [errorGlobal, setErrorGlobal] = useState<string | null>(null)

  const handleCampo = useCallback((campo: Campo, valor: string) => {
    if (campo === 'rut') {
      const limpio = valor.replace(/[^0-9kK]/g, '').toUpperCase()
      setForm(f => ({ ...f, rut: formatRut(limpio) }))
    } else {
      setForm(f => ({ ...f, [campo]: valor }))
    }
    setErrores(e => ({ ...e, [campo]: undefined }))
    setErrorGlobal(null)
  }, [])

  const handleSubmit = useCallback(async (ev: React.FormEvent) => {
    ev.preventDefault()
    const e = validar(form)
    if (Object.keys(e).length > 0) { setErrores(e); return }

    setEnviando(true); setErrorGlobal(null)
    const supabase = createClient()

    const { error } = await supabase.from('contactos').insert({
      nombre:        form.nombre.trim(),
      rut:           form.rut,
      email:         form.email.trim().toLowerCase(),
      telefono:      form.telefono.trim() || null,
      tipo_consulta: form.tipoConsulta,
      mensaje:       form.mensaje.trim(),
    })

    if (error) {
      setErrorGlobal('Ocurrió un error al enviar tu mensaje. Inténtalo nuevamente.')
      setEnviando(false)
      return
    }

    setEnviado(true)
    setForm(INICIAL)
    setEnviando(false)
  }, [form])

  if (enviado) {
    return (
      <div
        className="rounded-2xl p-8 text-center"
        style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}
      >
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ backgroundColor: '#dcfce7' }}
        >
          <svg className="w-7 h-7" style={{ color: '#15803d' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-bold mb-2" style={{ color: '#1b365d' }}>
          ¡Mensaje enviado!
        </h3>
        <p className="text-sm text-gray-500 mb-5">
          Te contactaremos pronto al correo indicado.
        </p>
        <button
          onClick={() => setEnviado(false)}
          className="text-sm font-semibold transition-colors hover:underline"
          style={{ color: '#345fb9' }}
        >
          Enviar otro mensaje
        </button>
      </div>
    )
  }

  const inputBase = (campo: Campo) => ({
    style: {
      border: errores[campo] ? '2px solid #ef4444' : '1.5px solid #e8edf4',
      color: '#1b365d',
      backgroundColor: '#f8fafc',
    } as React.CSSProperties,
    onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      e.currentTarget.style.borderColor = errores[campo] ? '#ef4444' : '#345fb9'
      e.currentTarget.style.backgroundColor = '#fff'
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      e.currentTarget.style.borderColor = errores[campo] ? '#ef4444' : '#e8edf4'
      e.currentTarget.style.backgroundColor = '#f8fafc'
    },
  })

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Nombre */}
      <div>
        <label htmlFor="cf-nombre" className="block text-sm font-semibold mb-1.5" style={{ color: '#1b365d' }}>
          Nombre completo <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <input
          id="cf-nombre"
          type="text"
          value={form.nombre}
          onChange={e => handleCampo('nombre', e.target.value)}
          placeholder="Tu nombre y apellido"
          autoComplete="name"
          className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
          {...inputBase('nombre')}
        />
        {errores.nombre && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errores.nombre}</p>}
      </div>

      {/* RUT + Email en fila */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cf-rut" className="block text-sm font-semibold mb-1.5" style={{ color: '#1b365d' }}>
            RUT <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            id="cf-rut"
            type="text"
            value={form.rut}
            onChange={e => handleCampo('rut', e.target.value)}
            placeholder="12.345.678-9"
            autoComplete="off"
            className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
            {...inputBase('rut')}
          />
          {errores.rut && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errores.rut}</p>}
        </div>

        <div>
          <label htmlFor="cf-email" className="block text-sm font-semibold mb-1.5" style={{ color: '#1b365d' }}>
            Email <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            id="cf-email"
            type="email"
            value={form.email}
            onChange={e => handleCampo('email', e.target.value)}
            placeholder="tu@email.com"
            autoComplete="email"
            className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
            {...inputBase('email')}
          />
          {errores.email && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errores.email}</p>}
        </div>
      </div>

      {/* Teléfono */}
      <div>
        <label htmlFor="cf-telefono" className="block text-sm font-semibold mb-1.5" style={{ color: '#1b365d' }}>
          Teléfono <span className="font-normal text-gray-400">(opcional)</span>
        </label>
        <input
          id="cf-telefono"
          type="tel"
          value={form.telefono}
          onChange={e => handleCampo('telefono', e.target.value)}
          placeholder="+56 9 XXXX XXXX"
          autoComplete="tel"
          className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
          {...inputBase('telefono')}
        />
      </div>

      {/* Tipo de consulta */}
      <div>
        <label htmlFor="cf-tipo" className="block text-sm font-semibold mb-1.5" style={{ color: '#1b365d' }}>
          Tipo de consulta <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <select
          id="cf-tipo"
          value={form.tipoConsulta}
          onChange={e => handleCampo('tipoConsulta', e.target.value)}
          className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all appearance-none"
          {...inputBase('tipoConsulta')}
        >
          <option value="">Selecciona una opción</option>
          {TIPOS_CONSULTA.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        {errores.tipoConsulta && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errores.tipoConsulta}</p>}
      </div>

      {/* Mensaje */}
      <div>
        <label htmlFor="cf-mensaje" className="block text-sm font-semibold mb-1.5" style={{ color: '#1b365d' }}>
          Mensaje <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <textarea
          id="cf-mensaje"
          value={form.mensaje}
          onChange={e => handleCampo('mensaje', e.target.value)}
          rows={5}
          placeholder="Cuéntanos en qué podemos ayudarte..."
          className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all resize-none"
          {...inputBase('mensaje')}
        />
        <div className="flex justify-between mt-1">
          {errores.mensaje
            ? <p className="text-xs" style={{ color: '#ef4444' }}>{errores.mensaje}</p>
            : <span />}
          <span className="text-xs text-gray-400 ml-auto">{form.mensaje.length} / 20 min.</span>
        </div>
      </div>

      {/* Error global */}
      {errorGlobal && (
        <div
          className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
          style={{ backgroundColor: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}
          role="alert"
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {errorGlobal}
        </div>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-bold text-white transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
        style={{ backgroundColor: '#a6bf00' }}
      >
        {enviando ? (
          <>
            <div className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
              style={{ borderColor: 'rgba(255,255,255,0.4)', borderTopColor: 'transparent' }} />
            Enviando...
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            Enviar consulta
          </>
        )}
      </button>
    </form>
  )
}
