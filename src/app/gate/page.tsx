'use client'
// Página de acceso gate — staging protection
// URL: /gate

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'

function GateForm() {
  const searchParams = useSearchParams()
  const from = searchParams.get('from') || '/'

  const [usuario, setUsuario] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const res = await fetch(`/api/gate?from=${encodeURIComponent(from)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: usuario, pass: contrasena }),
    })

    if (res.ok) {
      const { redirect } = await res.json()
      window.location.href = redirect || '/'
    } else {
      setError('Credenciales incorrectas')
      setLoading(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    height: '48px',
    padding: '0 16px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    color: '#1b365d',
    outline: 'none',
    background: 'white',
    boxSizing: 'border-box',
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#1b365d',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      {/* Logo */}
      <img
        src="/logo.png"
        alt="Seguros CLC"
        style={{
          height: '48px',
          width: 'auto',
          objectFit: 'contain',
          filter: 'brightness(0) invert(1)',
          marginBottom: '32px',
        }}
      />

      {/* Card */}
      <div
        style={{
          width: '100%',
          maxWidth: '380px',
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '40px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
        }}
      >
        <h1
          style={{
            fontSize: '18px',
            fontWeight: 600,
            color: '#1b365d',
            marginBottom: '6px',
            textAlign: 'center',
          }}
        >
          Acceso Restringido
        </h1>
        <p
          style={{
            fontSize: '13px',
            color: '#9aaabf',
            textAlign: 'center',
            marginBottom: '28px',
          }}
        >
          Portal en fase de desarrollo
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label
              htmlFor="gate-user"
              style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1b365d', marginBottom: '6px' }}
            >
              Usuario
            </label>
            <input
              id="gate-user"
              type="text"
              value={usuario}
              onChange={e => setUsuario(e.target.value)}
              autoComplete="username"
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label
              htmlFor="gate-pass"
              style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1b365d', marginBottom: '6px' }}
            >
              Contraseña
            </label>
            <input
              id="gate-pass"
              type="password"
              value={contrasena}
              onChange={e => setContrasena(e.target.value)}
              autoComplete="current-password"
              required
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              height: '48px',
              backgroundColor: '#a6bf00',
              color: 'white',
              border: 'none',
              borderRadius: '999px',
              fontSize: '15px',
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.75 : 1,
              marginTop: '4px',
            }}
          >
            {loading ? 'Verificando...' : 'Ingresar'}
          </button>

          {error && (
            <p style={{ fontSize: '13px', color: '#ef4444', textAlign: 'center', margin: 0 }}>
              {error}
            </p>
          )}
        </form>
      </div>
    </div>
  )
}

export default function GatePage() {
  return (
    <Suspense>
      <GateForm />
    </Suspense>
  )
}
