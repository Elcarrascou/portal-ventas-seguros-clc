'use client'

// Paso 5 — Datos de contacto y envío de cotización
import { useState, useCallback } from 'react'
import { formatRut, validateRut } from '@/lib/utils/rut'
import { validarFormatoSerieCI, validarSerieCI } from '@/lib/utils/validar-ci'

interface DatosContacto {
  nombre: string
  apellido: string
  rut: string
  email: string
  telefono: string
  serieCI: string
}

interface PasoContactoProps {
  onSubmit: (datos: DatosContacto) => Promise<void>
  onBack: () => void
  enviando: boolean
  errorEnvio: string | null
}

type CampoContacto = keyof DatosContacto

const CAMPOS_CONFIG: Array<{
  campo: CampoContacto
  label: string
  tipo: string
  placeholder: string
  autoComplete: string
  ayuda?: string
  opcional?: boolean
}> = [
  { campo: 'nombre',    label: 'Nombre',                      tipo: 'text',  placeholder: 'Tu nombre',           autoComplete: 'given-name'  },
  { campo: 'apellido',  label: 'Apellido',                    tipo: 'text',  placeholder: 'Tu apellido',         autoComplete: 'family-name' },
  { campo: 'rut',       label: 'RUT',                         tipo: 'text',  placeholder: '12.345.678-9',        autoComplete: 'off'         },
  { campo: 'email',     label: 'Email',                       tipo: 'email', placeholder: 'tu@email.com',        autoComplete: 'email'       },
  { campo: 'telefono',  label: 'Teléfono',                    tipo: 'tel',   placeholder: '+56 9 xxxx xxxx',     autoComplete: 'tel'         },
  {
    campo: 'serieCI',
    label: 'Número de serie de tu CI',
    tipo:  'text',
    placeholder: 'A00000000',
    autoComplete: 'off',
    opcional: true,
    ayuda: 'Opcional. Lo encontrarás al dorso de tu cédula (8–9 caracteres). Solo se requiere al momento de contratar.',
  },
]

export default function PasoContacto({ onSubmit, onBack, enviando, errorEnvio }: PasoContactoProps) {
  const [datos, setDatos] = useState<DatosContacto>({
    nombre: '', apellido: '', rut: '', email: '', telefono: '', serieCI: '',
  })
  const [errores, setErrores]     = useState<Partial<Record<CampoContacto, string>>>({})
  const [validandoCI, setValidandoCI] = useState(false)

  const handleCampo = useCallback((campo: CampoContacto, valor: string) => {
    if (campo === 'rut') {
      const formateado = formatRut(valor.replace(/[^0-9kK]/g, '').toUpperCase())
      setDatos(d => ({ ...d, rut: formateado }))
    } else {
      setDatos(d => ({ ...d, [campo]: valor }))
    }
    setErrores(e => ({ ...e, [campo]: undefined }))
  }, [])

  const validarCampos = useCallback((): boolean => {
    const nuevosErrores: Partial<Record<CampoContacto, string>> = {}

    if (!datos.nombre.trim())  nuevosErrores.nombre   = 'Ingresa tu nombre'
    if (!datos.apellido.trim()) nuevosErrores.apellido = 'Ingresa tu apellido'

    if (!datos.rut) {
      nuevosErrores.rut = 'Ingresa tu RUT'
    } else if (!validateRut(datos.rut)) {
      nuevosErrores.rut = 'El RUT no es válido'
    }

    if (!datos.email) {
      nuevosErrores.email = 'Ingresa tu email'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) {
      nuevosErrores.email = 'El email no es válido'
    }

    if (!datos.telefono.trim()) nuevosErrores.telefono = 'Ingresa tu teléfono'

    // SerieCI es opcional en la cotización — solo validar formato si el usuario la ingresó
    if (datos.serieCI && !validarFormatoSerieCI(datos.serieCI)) {
      nuevosErrores.serieCI = 'El número de serie debe tener entre 8 y 9 caracteres'
    }

    setErrores(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }, [datos])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validarCampos()) return

    // Solo validar CI contra el Registro Civil si el usuario ingresó la serie
    if (datos.serieCI.trim()) {
      setValidandoCI(true)
      const ciValida = await validarSerieCI(datos.rut, datos.serieCI)
      setValidandoCI(false)

      if (!ciValida) {
        setErrores(prev => ({
          ...prev,
          serieCI: 'No pudimos validar tu identidad. Verifica el número de serie de tu cédula.',
        }))
        return
      }
    }

    await onSubmit(datos)
  }, [datos, validarCampos, onSubmit])

  const estaEnviando = enviando || validandoCI

  return (
    <div>
      <h2 className="text-xl font-black mb-1" style={{ color: '#1b365d' }}>
        ¡Ya casi! Solo necesitamos tus datos
      </h2>
      <p className="text-sm mb-6" style={{ color: '#9aaabf' }}>
        Para enviarte tu cotización y que un ejecutivo pueda contactarte
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="flex flex-col gap-4 mb-5">
          {CAMPOS_CONFIG.map(({ campo, label, tipo, placeholder, autoComplete, ayuda, opcional }) => (
            <div key={campo}>
              <label
                htmlFor={`campo-${campo}`}
                className="block text-sm font-semibold mb-1.5"
                style={{ color: opcional ? '#5a6e8a' : '#1b365d' }}
              >
                {label}
                {opcional && (
                  <span style={{ color: '#9ca3af', fontSize: '11px', marginLeft: '6px', fontWeight: 400 }}>
                    (Opcional)
                  </span>
                )}
              </label>
              <input
                id={`campo-${campo}`}
                type={tipo}
                value={datos[campo]}
                onChange={e => handleCampo(campo, e.target.value)}
                placeholder={placeholder}
                autoComplete={autoComplete}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-150"
                style={{
                  border: errores[campo] ? '2px solid #ef4444' : '1.5px solid #e8edf4',
                  color: '#1b365d',
                  backgroundColor: '#f8fafc',
                }}
                onFocus={e => {
                  e.currentTarget.style.borderColor = errores[campo] ? '#ef4444' : '#345fb9'
                  e.currentTarget.style.backgroundColor = '#fff'
                }}
                onBlur={e => {
                  e.currentTarget.style.borderColor = errores[campo] ? '#ef4444' : '#e8edf4'
                  e.currentTarget.style.backgroundColor = '#f8fafc'
                }}
              />
              {ayuda && !errores[campo] && (
                <p className="text-xs mt-1" style={{ color: '#9aaabf' }}>{ayuda}</p>
              )}
              {errores[campo] && (
                <p className="text-xs mt-1" style={{ color: '#ef4444' }}>
                  {errores[campo]}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Error de envío */}
        {errorEnvio && (
          <div
            className="flex items-start gap-2 px-4 py-3 rounded-xl mb-4"
            style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.20)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p className="text-sm" style={{ color: '#ef4444' }}>{errorEnvio}</p>
          </div>
        )}

        {/* Aviso de privacidad */}
        <p className="text-xs mb-5" style={{ color: '#9aaabf' }}>
          Tus datos son tratados según nuestra{' '}
          <a href="/privacidad" className="underline hover:opacity-70" style={{ color: '#345fb9' }}>
            política de privacidad
          </a>
          . No compartimos tu información con terceros.
        </p>

        {/* Acciones */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onBack}
            disabled={estaEnviando}
            className="flex items-center gap-1.5 px-5 py-3 rounded-full text-sm font-medium transition-all duration-150 active:scale-[0.97] disabled:opacity-50"
            style={{ border: '1.5px solid #e8edf4', color: '#5a6e8a' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Atrás
          </button>
          <button
            type="submit"
            disabled={estaEnviando}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-105 active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ backgroundColor: '#a6bf00' }}
          >
            {estaEnviando ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'rgba(255,255,255,0.6)', borderTopColor: 'transparent' }} />
                {validandoCI ? 'Validando identidad...' : 'Guardando...'}
              </>
            ) : (
              <>
                Ver mi cotización
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
