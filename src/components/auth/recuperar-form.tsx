'use client'

// Formulario recuperar contraseña — Supabase Auth resetPasswordForEmail
import { useState, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

type Estado = 'idle' | 'enviando' | 'enviado' | 'error'

export default function RecuperarForm() {
  const [email, setEmail]   = useState('')
  const [estado, setEstado] = useState<Estado>('idle')
  const [error, setError]   = useState<string | null>(null)

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) { setError('Ingresa tu email'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('El email no tiene un formato válido')
      return
    }

    setEstado('enviando')
    setError(null)

    const supabase = createClient()
    const { error: authError } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo: `${window.location.origin}/auth/nueva-password` }
    )

    if (authError) {
      setError('No pudimos enviar el email. Inténtalo nuevamente.')
      setEstado('error')
      return
    }

    setEstado('enviado')
  }, [email])

  // Estado: email enviado
  if (estado === 'enviado') {
    return (
      <div className="text-center">
        <div
          className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5"
          style={{ backgroundColor: 'rgba(166,191,0,0.12)' }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#6b8f00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
        </div>
        <h2 className="text-xl font-black mb-2" style={{ color: '#1b365d' }}>
          ¡Revisa tu email!
        </h2>
        <p className="text-sm mb-6 leading-relaxed" style={{ color: '#5a6e8a' }}>
          Te enviamos un enlace a{' '}
          <strong style={{ color: '#1b365d' }}>{email}</strong>{' '}
          para restablecer tu contraseña.
        </p>
        <p className="text-xs mb-6" style={{ color: '#9aaabf' }}>
          No ves el email? Revisa tu carpeta de spam.
        </p>
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-2 text-sm font-semibold transition-colors hover:opacity-70"
          style={{ color: '#345fb9' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Volver al login
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Encabezado */}
      <div className="mb-7">
        <h1 className="text-2xl font-black mb-1" style={{ color: '#1b365d' }}>
          Recupera tu contraseña
        </h1>
        <p className="text-sm" style={{ color: '#9aaabf' }}>
          Te enviaremos un enlace para crear una nueva contraseña
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Email */}
        <div>
          <label htmlFor="rec-email" className="block text-sm font-semibold mb-1.5" style={{ color: '#1b365d' }}>
            Email de tu cuenta
          </label>
          <input
            id="rec-email"
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setError(null) }}
            placeholder="tu@email.com"
            autoComplete="email"
            className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-150"
            style={{
              border: error ? '2px solid #ef4444' : '1.5px solid #e8edf4',
              color: '#1b365d',
              backgroundColor: '#f8fafc',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = error ? '#ef4444' : '#345fb9'; e.currentTarget.style.backgroundColor = '#fff' }}
            onBlur={e => { e.currentTarget.style.borderColor = error ? '#ef4444' : '#e8edf4'; e.currentTarget.style.backgroundColor = '#f8fafc' }}
          />
          {error && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{error}</p>}
        </div>

        {/* Botón enviar */}
        <button
          type="submit"
          disabled={estado === 'enviando'}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          style={{ backgroundColor: '#345fb9' }}
        >
          {estado === 'enviando' ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'rgba(255,255,255,0.5)', borderTopColor: 'transparent' }} />
              Enviando...
            </>
          ) : 'Enviar enlace'}
        </button>
      </form>

      {/* Link volver */}
      <div className="flex items-center justify-center mt-5">
        <Link
          href="/auth/login"
          className="flex items-center gap-1.5 text-sm font-medium transition-colors hover:opacity-70"
          style={{ color: '#345fb9' }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Volver al login
        </Link>
      </div>
    </div>
  )
}
