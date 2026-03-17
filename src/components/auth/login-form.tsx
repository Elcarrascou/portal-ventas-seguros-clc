'use client'

// Formulario de login — Supabase Auth con signInWithPassword
import { useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

// Mapeo de errores de Supabase a mensajes amigables — configuración de UI
const ERROR_MESSAGES: Record<string, string> = {
  'Invalid login credentials':         'Email o contraseña incorrectos',
  'Email not confirmed':               'Debes confirmar tu email antes de ingresar. Revisa tu bandeja de entrada.',
  'Too many requests':                 'Demasiados intentos. Espera unos minutos e intenta de nuevo.',
  'User not found':                    'No existe una cuenta con ese email',
}

function mapearError(mensaje: string): string {
  for (const [clave, traduccion] of Object.entries(ERROR_MESSAGES)) {
    if (mensaje.includes(clave)) return traduccion
  }
  return 'Ocurrió un error al ingresar. Inténtalo nuevamente.'
}

interface LoginFormProps {
  mensajeExito?: string
}

export default function LoginForm({ mensajeExito }: LoginFormProps) {
  const router = useRouter()
  const [email, setEmail]           = useState('')
  const [password, setPassword]     = useState('')
  const [mostrarPass, setMostrarPass] = useState(false)
  const [cargando, setCargando]     = useState(false)
  const [error, setError]           = useState<string | null>(null)

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!email.trim()) { setError('Ingresa tu email'); return }
    if (!password)     { setError('Ingresa tu contraseña'); return }

    setCargando(true)
    const supabase = createClient()

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })

    if (authError) {
      setError(mapearError(authError.message))
      setCargando(false)
      return
    }

    router.push('/portal')
    router.refresh()
  }, [email, password, router])

  return (
    <div>
      {/* Encabezado */}
      <div className="mb-7">
        <h1 className="text-2xl font-black mb-1" style={{ color: '#1b365d' }}>
          Bienvenido de vuelta
        </h1>
        <p className="text-sm" style={{ color: '#9aaabf' }}>
          Ingresa a tu portal de asegurado
        </p>
      </div>

      {/* Mensaje de éxito (ej: registro completado) */}
      {mensajeExito && (
        <div
          className="flex items-start gap-2.5 px-4 py-3 rounded-xl mb-5"
          style={{ backgroundColor: 'rgba(166,191,0,0.10)', border: '1px solid rgba(166,191,0,0.30)' }}
          role="alert"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b8f00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <p className="text-sm font-medium" style={{ color: '#4a6300' }}>{mensajeExito}</p>
        </div>
      )}

      {/* Formulario */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

        {/* Email */}
        <div>
          <label htmlFor="login-email" className="block text-sm font-semibold mb-1.5" style={{ color: '#1b365d' }}>
            Email
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setError(null) }}
            placeholder="tu@email.com"
            autoComplete="email"
            className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-150"
            style={{ border: '1.5px solid #e8edf4', color: '#1b365d', backgroundColor: '#f8fafc' }}
            onFocus={e => { e.currentTarget.style.borderColor = '#345fb9'; e.currentTarget.style.backgroundColor = '#fff' }}
            onBlur={e => { e.currentTarget.style.borderColor = '#e8edf4'; e.currentTarget.style.backgroundColor = '#f8fafc' }}
          />
        </div>

        {/* Contraseña */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="block text-sm font-semibold" style={{ color: '#1b365d' }}>
              Contraseña
            </label>
            <Link
              href="/auth/recuperar"
              className="text-xs font-medium transition-colors hover:opacity-70"
              style={{ color: '#345fb9' }}
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={mostrarPass ? 'text' : 'password'}
              value={password}
              onChange={e => { setPassword(e.target.value); setError(null) }}
              placeholder="••••••••"
              autoComplete="current-password"
              className="w-full px-4 py-3 pr-11 rounded-xl text-sm outline-none transition-all duration-150"
              style={{ border: '1.5px solid #e8edf4', color: '#1b365d', backgroundColor: '#f8fafc' }}
              onFocus={e => { e.currentTarget.style.borderColor = '#345fb9'; e.currentTarget.style.backgroundColor = '#fff' }}
              onBlur={e => { e.currentTarget.style.borderColor = '#e8edf4'; e.currentTarget.style.backgroundColor = '#f8fafc' }}
            />
            <button
              type="button"
              onClick={() => setMostrarPass(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-60"
              style={{ color: '#9aaabf' }}
              aria-label={mostrarPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {mostrarPass ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            className="flex items-start gap-2 px-3.5 py-3 rounded-xl"
            style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.20)' }}
            role="alert"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p className="text-sm" style={{ color: '#ef4444' }}>{error}</p>
          </div>
        )}

        {/* Botón ingresar */}
        <button
          type="submit"
          disabled={cargando}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed mt-1"
          style={{ backgroundColor: '#345fb9' }}
        >
          {cargando ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'rgba(255,255,255,0.5)', borderTopColor: 'transparent' }} />
              Ingresando...
            </>
          ) : 'Ingresar'}
        </button>
      </form>

      {/* Separador */}
      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px" style={{ backgroundColor: '#e8edf4' }} aria-hidden="true" />
        <span className="text-xs" style={{ color: '#9aaabf' }}>¿No tienes cuenta?</span>
        <div className="flex-1 h-px" style={{ backgroundColor: '#e8edf4' }} aria-hidden="true" />
      </div>

      {/* Registro */}
      <Link
        href="/auth/registro"
        className="flex items-center justify-center w-full py-3.5 rounded-full text-sm font-semibold transition-all duration-150 hover:bg-[#f5f7fa] active:scale-[0.98]"
        style={{ border: '1.5px solid #e8edf4', color: '#1b365d' }}
      >
        Regístrate
      </Link>
    </div>
  )
}
