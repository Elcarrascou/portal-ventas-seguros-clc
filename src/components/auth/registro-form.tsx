'use client'

// Formulario de registro — Supabase Auth con signUp + inserción de perfil
import { useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { formatRut, validateRut } from '@/lib/utils/rut'
import { validarFormatoSerieCI, validarSerieCI } from '@/lib/utils/validar-ci'
import { enviarEmail } from '@/lib/email/enviar-email'
import { emailBienvenida } from '@/lib/email/templates'

// ─────────────────────────────────────────────
// Tipos
// ─────────────────────────────────────────────
interface FormState {
  nombre: string
  apellido: string
  rut: string
  serieCI: string
  email: string
  password: string
  confirmarPassword: string
}

type CampoForm = keyof FormState

// ─────────────────────────────────────────────
// Validaciones
// ─────────────────────────────────────────────
function validarCampos(datos: FormState): Partial<Record<CampoForm, string>> {
  const errores: Partial<Record<CampoForm, string>> = {}

  if (!datos.nombre.trim())    errores.nombre   = 'Ingresa tu nombre'
  if (!datos.apellido.trim())  errores.apellido = 'Ingresa tu apellido'

  if (!datos.rut) {
    errores.rut = 'Ingresa tu RUT'
  } else if (!validateRut(datos.rut)) {
    errores.rut = 'El RUT ingresado no es válido'
  }

  if (!datos.serieCI.trim()) {
    errores.serieCI = 'Ingresa el número de serie de tu cédula'
  } else if (!validarFormatoSerieCI(datos.serieCI)) {
    errores.serieCI = 'El número de serie debe tener entre 8 y 9 caracteres'
  }

  if (!datos.email) {
    errores.email = 'Ingresa tu email'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) {
    errores.email = 'El email no tiene un formato válido'
  }

  if (!datos.password) {
    errores.password = 'Ingresa una contraseña'
  } else if (datos.password.length < 8) {
    errores.password = 'La contraseña debe tener al menos 8 caracteres'
  }

  if (!datos.confirmarPassword) {
    errores.confirmarPassword = 'Confirma tu contraseña'
  } else if (datos.password !== datos.confirmarPassword) {
    errores.confirmarPassword = 'Las contraseñas no coinciden'
  }

  return errores
}

// ─────────────────────────────────────────────
// Componente
// ─────────────────────────────────────────────
export default function RegistroForm() {
  const router = useRouter()

  const [datos, setDatos] = useState<FormState>({
    nombre: '', apellido: '', rut: '', serieCI: '', email: '', password: '', confirmarPassword: '',
  })
  const [errores, setErrores]         = useState<Partial<Record<CampoForm, string>>>({})
  const [mostrarPass, setMostrarPass] = useState(false)
  const [cargando, setCargando]       = useState(false)
  const [errorGlobal, setErrorGlobal] = useState<string | null>(null)

  const handleCampo = useCallback((campo: CampoForm, valor: string) => {
    if (campo === 'rut') {
      const rutLimpio = valor.replace(/[^0-9kK]/g, '').toUpperCase()
      setDatos(d => ({ ...d, rut: formatRut(rutLimpio) }))
    } else {
      setDatos(d => ({ ...d, [campo]: valor }))
    }
    setErrores(e => ({ ...e, [campo]: undefined }))
    setErrorGlobal(null)
  }, [])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    const nuevosErrores = validarCampos(datos)
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores)
      return
    }

    setCargando(true)
    setErrorGlobal(null)

    // Validar serie CI contra el Registro Civil
    const ciValida = await validarSerieCI(datos.rut, datos.serieCI)
    if (!ciValida) {
      setErrores(prev => ({
        ...prev,
        serieCI: 'No pudimos validar tu identidad. Verifica el número de serie de tu cédula.',
      }))
      setCargando(false)
      return
    }
    const supabase = createClient()

    // 1. Crear usuario en Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: datos.email.trim().toLowerCase(),
      password: datos.password,
      options: {
        data: {
          nombre:   datos.nombre.trim(),
          apellido: datos.apellido.trim(),
        },
      },
    })

    if (authError) {
      if (authError.message.includes('already registered')) {
        setErrorGlobal('Este email ya tiene una cuenta. Inicia sesión o recupera tu contraseña.')
      } else {
        setErrorGlobal('Ocurrió un error al crear tu cuenta. Inténtalo nuevamente.')
      }
      setCargando(false)
      return
    }

    // 2. Insertar perfil si el usuario fue creado y hay sesión activa
    //    (Supabase puede requerir confirmación de email según configuración)
    if (authData.user) {
      await supabase.from('perfiles').insert({
        id:       authData.user.id,
        nombre:   datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        rut:      datos.rut,
      })
      // El insert puede fallar si email confirmation está activo (sin sesión)
      // Se ignora el error aquí — el perfil se puede completar desde el portal
    }

    // 3. Crear notificación de bienvenida si el usuario ya tiene sesión activa
    if (authData.user) {
      await supabase.from('notificaciones').insert({
        user_id: authData.user.id,
        tipo:    'bienvenida',
        titulo:  '¡Bienvenido a Seguros CLC!',
        mensaje: 'Tu cuenta fue creada exitosamente. Aquí podrás gestionar tus seguros y solicitar reembolsos cuando lo necesites.',
        metadata: null,
      })
    }

    // 4. Email de bienvenida (best-effort)
    enviarEmail(
      datos.email.trim().toLowerCase(),
      '¡Bienvenido/a a Seguros CLC!',
      emailBienvenida({
        nombre: datos.nombre.trim(),
        email:  datos.email.trim().toLowerCase(),
      }),
    ).catch(() => { /* best-effort */ })

    // 5. Redirigir a login con mensaje de éxito
    router.push('/login?message=Cuenta creada. Revisa tu email para confirmar tu registro.')
  }, [datos, router])

  const CAMPOS_CONFIG: Array<{
    campo: CampoForm
    label: string
    tipo: string
    placeholder: string
    autoComplete: string
    esPassword?: boolean
    ayuda?: string
  }> = [
    { campo: 'nombre',            label: 'Nombre',               tipo: 'text',     placeholder: 'Tu nombre',        autoComplete: 'given-name' },
    { campo: 'apellido',          label: 'Apellido',             tipo: 'text',     placeholder: 'Tu apellido',      autoComplete: 'family-name' },
    { campo: 'rut',               label: 'RUT',                  tipo: 'text',     placeholder: '12.345.678-9',     autoComplete: 'off' },
    { campo: 'serieCI',           label: 'Número de serie de tu CI', tipo: 'text', placeholder: 'A00000000', autoComplete: 'off', ayuda: 'Al dorso de tu cédula de identidad (8–9 caracteres).' },
    { campo: 'email',             label: 'Email',                tipo: 'email',    placeholder: 'tu@email.com',     autoComplete: 'email' },
    { campo: 'password',          label: 'Contraseña',           tipo: 'password', placeholder: 'Mínimo 8 caracteres', autoComplete: 'new-password', esPassword: true },
    { campo: 'confirmarPassword', label: 'Confirmar contraseña', tipo: 'password', placeholder: 'Repite tu contraseña', autoComplete: 'new-password', esPassword: true },
  ]

  return (
    <div>
      {/* Encabezado */}
      <div className="mb-6">
        <h1 className="text-2xl font-black mb-1" style={{ color: '#1b365d' }}>
          Crea tu cuenta
        </h1>
        <p className="text-sm" style={{ color: '#9aaabf' }}>
          Accede a tu portal de asegurado
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        {CAMPOS_CONFIG.map(({ campo, label, tipo, placeholder, autoComplete, esPassword, ayuda }) => (
          <div key={campo}>
            <label
              htmlFor={`reg-${campo}`}
              className="block text-sm font-semibold mb-1.5"
              style={{ color: '#1b365d' }}
            >
              {label}
            </label>
            <div className="relative">
              <input
                id={`reg-${campo}`}
                type={esPassword ? (mostrarPass ? 'text' : 'password') : tipo}
                value={datos[campo]}
                onChange={e => handleCampo(campo, e.target.value)}
                placeholder={placeholder}
                autoComplete={autoComplete}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-150"
                style={{
                  border: errores[campo] ? '2px solid #ef4444' : '1.5px solid #e8edf4',
                  color: '#1b365d',
                  backgroundColor: '#f8fafc',
                  paddingRight: esPassword ? '2.75rem' : undefined,
                }}
                onFocus={e => { e.currentTarget.style.borderColor = errores[campo] ? '#ef4444' : '#345fb9'; e.currentTarget.style.backgroundColor = '#fff' }}
                onBlur={e => { e.currentTarget.style.borderColor = errores[campo] ? '#ef4444' : '#e8edf4'; e.currentTarget.style.backgroundColor = '#f8fafc' }}
              />
              {/* Toggle mostrar/ocultar para el primer campo password */}
              {campo === 'password' && (
                <button
                  type="button"
                  onClick={() => setMostrarPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-60"
                  style={{ color: '#9aaabf' }}
                  aria-label={mostrarPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {mostrarPass ? (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              )}
            </div>
            {ayuda && !errores[campo] && (
              <p className="text-xs mt-1" style={{ color: '#9aaabf' }}>{ayuda}</p>
            )}
            {errores[campo] && (
              <p className="text-xs mt-1" style={{ color: '#ef4444' }}>
                {errores[campo]}
              </p>
            )}
            {/* Validación en tiempo real de fortaleza de contraseña */}
            {campo === 'password' && datos.password.length > 0 && (
              <div className="flex items-center gap-2 mt-1.5">
                <div className="flex gap-1 flex-1">
                  {[1, 2, 3].map(nivel => (
                    <div
                      key={nivel}
                      className="h-1 flex-1 rounded-full transition-colors duration-200"
                      style={{
                        backgroundColor: datos.password.length >= nivel * 4
                          ? nivel === 3 ? '#a6bf00' : nivel === 2 ? '#4a75b3' : '#e8edf4'
                          : '#e8edf4',
                      }}
                    />
                  ))}
                </div>
                <span className="text-[10px]" style={{ color: '#9aaabf' }}>
                  {datos.password.length < 4 ? 'Débil' : datos.password.length < 8 ? 'Regular' : 'Fuerte'}
                </span>
              </div>
            )}
          </div>
        ))}

        {/* Error global */}
        {errorGlobal && (
          <div
            className="flex items-start gap-2 px-3.5 py-3 rounded-xl"
            style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.20)' }}
            role="alert"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p className="text-sm" style={{ color: '#ef4444' }}>{errorGlobal}</p>
          </div>
        )}

        {/* Botón registrar */}
        <button
          type="submit"
          disabled={cargando}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed mt-1"
          style={{ backgroundColor: '#a6bf00' }}
        >
          {cargando ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'rgba(255,255,255,0.5)', borderTopColor: 'transparent' }} />
              Creando cuenta...
            </>
          ) : 'Crear cuenta'}
        </button>
      </form>

      {/* Link a login */}
      <p className="text-center text-sm mt-5" style={{ color: '#9aaabf' }}>
        ¿Ya tienes cuenta?{' '}
        <Link href="/login" className="font-semibold transition-colors hover:opacity-70" style={{ color: '#345fb9' }}>
          Inicia sesión
        </Link>
      </p>
    </div>
  )
}
