'use client'

// Paso 2 — Fecha de nacimiento con validación de edad contra el producto
import { useState, useCallback } from 'react'

interface PasoDatosPersonalesBasicosProps {
  edadMinima: number | null
  edadMaxima: number | null
  fechaNacimientoInicial: string
  onNext: (fechaNacimiento: string) => void
  onBack: () => void
}

function calcularEdad(fechaNacimiento: string): number {
  const hoy = new Date()
  const nacimiento = new Date(fechaNacimiento)
  let edad = hoy.getFullYear() - nacimiento.getFullYear()
  const mes = hoy.getMonth() - nacimiento.getMonth()
  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--
  }
  return edad
}

export default function PasoDatosPersonalesBasicos({
  edadMinima,
  edadMaxima,
  fechaNacimientoInicial,
  onNext,
  onBack,
}: PasoDatosPersonalesBasicosProps) {
  const [fecha, setFecha] = useState(fechaNacimientoInicial)
  const [error, setError] = useState<string | null>(null)

  const edad = fecha ? calcularEdad(fecha) : null

  // Fecha máxima: hoy (no puede nacer en el futuro)
  const fechaMaxima = new Date().toISOString().split('T')[0]
  // Fecha mínima: 120 años atrás
  const fechaMinima = new Date(
    new Date().setFullYear(new Date().getFullYear() - 120)
  ).toISOString().split('T')[0]

  const handleContinuar = useCallback(() => {
    if (!fecha) {
      setError('Por favor ingresa tu fecha de nacimiento')
      return
    }
    const edadCalculada = calcularEdad(fecha)
    if (edadMinima !== null && edadCalculada < edadMinima) {
      setError(`La edad mínima para este seguro es ${edadMinima} años`)
      return
    }
    if (edadMaxima !== null && edadCalculada > edadMaxima) {
      setError(`La edad máxima para este seguro es ${edadMaxima} años`)
      return
    }
    setError(null)
    onNext(fecha)
  }, [fecha, edadMinima, edadMaxima, onNext])

  return (
    <div>
      <h2 className="text-xl font-black mb-1" style={{ color: '#1b365d' }}>
        ¿Cuándo naciste?
      </h2>
      <p className="text-sm mb-7" style={{ color: '#9aaabf' }}>
        Tu edad determina el precio de tu seguro
      </p>

      {/* Input de fecha */}
      <div className="mb-2">
        <label htmlFor="fecha-nacimiento" className="block text-sm font-semibold mb-2" style={{ color: '#1b365d' }}>
          Fecha de nacimiento
        </label>
        <input
          id="fecha-nacimiento"
          type="date"
          value={fecha}
          min={fechaMinima}
          max={fechaMaxima}
          onChange={e => {
            setFecha(e.target.value)
            setError(null)
          }}
          className="w-full px-4 py-3 rounded-xl text-base transition-all duration-150 outline-none"
          style={{
            border: error ? '2px solid #ef4444' : '1.5px solid #e8edf4',
            color: '#1b365d',
            backgroundColor: '#f8fafc',
          }}
          onFocus={e => { e.currentTarget.style.borderColor = '#345fb9'; e.currentTarget.style.backgroundColor = '#fff' }}
          onBlur={e => { e.currentTarget.style.borderColor = error ? '#ef4444' : '#e8edf4'; e.currentTarget.style.backgroundColor = '#f8fafc' }}
        />
      </div>

      {/* Edad calculada en tiempo real */}
      {edad !== null && edad >= 0 && (
        <div
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl mb-4"
          style={{
            backgroundColor: edad >= (edadMinima ?? 0) && edad <= (edadMaxima ?? 150)
              ? 'rgba(166,191,0,0.10)'
              : 'rgba(239,68,68,0.08)',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke={edad >= (edadMinima ?? 0) && edad <= (edadMaxima ?? 150) ? '#6b8f00' : '#ef4444'}
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span className="text-sm font-medium" style={{ color: '#1b365d' }}>
            Tienes{' '}
            <strong style={{ color: edad >= (edadMinima ?? 0) && edad <= (edadMaxima ?? 150) ? '#a6bf00' : '#ef4444' }}>
              {edad} años
            </strong>
            {edadMinima !== null && edadMaxima !== null && (
              <span style={{ color: '#9aaabf' }}>
                {' '}· Este seguro cubre de {edadMinima} a {edadMaxima} años
              </span>
            )}
          </span>
        </div>
      )}

      {/* Error de validación */}
      {error && (
        <p className="text-sm mb-4" style={{ color: '#ef4444' }}>
          {error}
        </p>
      )}

      {/* Acciones */}
      <div className="flex gap-3 mt-6">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-5 py-3 rounded-full text-sm font-medium transition-all duration-150 active:scale-[0.97]"
          style={{ border: '1.5px solid #e8edf4', color: '#5a6e8a' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Atrás
        </button>
        <button
          onClick={handleContinuar}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-105 active:scale-[0.97]"
          style={{ backgroundColor: '#345fb9' }}
        >
          Continuar
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
