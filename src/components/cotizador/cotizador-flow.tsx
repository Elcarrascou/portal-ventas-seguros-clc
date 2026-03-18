'use client'

// CotizadorFlow — Orquestador principal del flujo de cotización
// Maneja el estado global, offline mode y renderiza el paso actual
import { useState, useCallback, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Producto, Plan, Carga } from '@/types/seguros'
import ProgressBar from '@/components/cotizador/progress-bar'
import PasoSistemaSalud from '@/components/cotizador/pasos/paso-sistema-salud'
import PasoDatosPersonalesBasicos from '@/components/cotizador/pasos/paso-datos-personales-basicos'
import PasoCargas from '@/components/cotizador/pasos/paso-cargas'
import PasoSeleccionPlan from '@/components/cotizador/pasos/paso-seleccion-plan'
import PasoContacto from '@/components/cotizador/pasos/paso-contacto'
import PrecioEstimado from '@/components/cotizador/precio-estimado'
import {
  guardarCotizadorOffline,
  cargarCotizadorOffline,
  limpiarCotizadorOffline,
} from '@/lib/utils/offline-storage'

// ─────────────────────────────────────────────
// Tipos del estado del cotizador
// ─────────────────────────────────────────────
interface CotizadorState {
  pasoActual: number
  sistemaSalud: 'fonasa' | 'isapre' | ''
  fechaNacimiento: string
  tieneCargas: boolean
  cargas: Carga[]
  planSeleccionado: Plan | null
}

interface DatosContacto {
  nombre: string
  apellido: string
  rut: string
  email: string
  telefono: string
  serieCI: string
}

// ─────────────────────────────────────────────
// Props del componente
// ─────────────────────────────────────────────
interface CotizadorFlowProps {
  producto: Producto
  planPreseleccionado: Plan | null
}

const TOTAL_PASOS = 5

// Productos que no tienen cargas familiares — saltan directamente al paso 4
const PRODUCTOS_SIN_CARGAS = ['escolar', 'recien-nacido']

const STATE_INICIAL: CotizadorState = {
  pasoActual: 1,
  sistemaSalud: '',
  fechaNacimiento: '',
  tieneCargas: false,
  cargas: [],
  planSeleccionado: null,
}

export default function CotizadorFlow({ producto, planPreseleccionado }: CotizadorFlowProps) {
  const router = useRouter()
  const saltarCargas = PRODUCTOS_SIN_CARGAS.includes(producto.slug)

  const [state, setState] = useState<CotizadorState>({
    ...STATE_INICIAL,
    planSeleccionado: planPreseleccionado,
  })

  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null)

  // ── Offline mode ──────────────────────────────────────────────────────────
  const [isOnline, setIsOnline]       = useState(true)
  const [datosOffline, setDatosOffline] = useState<CotizadorState | null>(null)
  const [mostrarBanner, setMostrarBanner] = useState(false)
  const isFirstRender = useRef(true)

  // Detectar estado de conexión
  useEffect(() => {
    setIsOnline(navigator.onLine)

    function handleOnline()  { setIsOnline(true)  }
    function handleOffline() { setIsOnline(false) }

    window.addEventListener('online',  handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online',  handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Verificar si hay datos offline al cargar
  useEffect(() => {
    const savedState = cargarCotizadorOffline() as CotizadorState | null
    if (savedState && savedState.pasoActual && savedState.pasoActual > 1) {
      setDatosOffline(savedState)
    }
  }, [])

  // Guardar en localStorage en cada cambio de paso
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    guardarCotizadorOffline(state)
  }, [state])

  // Intentar sincronizar al volver online
  useEffect(() => {
    if (isOnline && !mostrarBanner) return
    if (isOnline) setMostrarBanner(false)
  }, [isOnline, mostrarBanner])

  function continuarOffline() {
    if (datosOffline) {
      setState(datosOffline)
    }
    setDatosOffline(null)
  }

  function empezarNuevo() {
    limpiarCotizadorOffline()
    setDatosOffline(null)
    setState({ ...STATE_INICIAL, planSeleccionado: planPreseleccionado })
  }

  // ── Handlers de avance ────────────────────────────────────────────────────
  const handleSistemaSalud = useCallback((sistemaSalud: 'fonasa' | 'isapre') => {
    setState(s => ({ ...s, sistemaSalud, pasoActual: 2 }))
  }, [])

  const handleFechaNacimiento = useCallback((fechaNacimiento: string) => {
    // Saltar paso 3 (cargas) para productos sin cargas familiares
    setState(s => ({ ...s, fechaNacimiento, pasoActual: saltarCargas ? 4 : 3 }))
  }, [saltarCargas])

  const handleCargas = useCallback((tieneCargas: boolean, cargas: Carga[]) => {
    setState(s => ({ ...s, tieneCargas, cargas, pasoActual: 4 }))
  }, [])

  const handlePlan = useCallback((planSeleccionado: Plan) => {
    setState(s => ({ ...s, planSeleccionado, pasoActual: 5 }))
  }, [])

  const handleBack = useCallback(() => {
    setState(s => {
      // Saltar paso 3 (cargas) al retroceder para productos sin cargas familiares
      if (saltarCargas && s.pasoActual === 4) return { ...s, pasoActual: 2 }
      return { ...s, pasoActual: Math.max(1, s.pasoActual - 1) }
    })
  }, [saltarCargas])

  // ── Envío final: guardar via API route server-side y redirigir ───────────
  const handleContacto = useCallback(async (datos: DatosContacto) => {
    setEnviando(true)
    setErrorEnvio(null)

    try {
      // Llamar a la API route server-side
      const res = await fetch('/api/cotizaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          producto_id:      producto.id,
          plan_id:          state.planSeleccionado?.id ?? null,
          nombre:           datos.nombre,
          apellido:         datos.apellido,
          rut:              datos.rut,
          email:            datos.email,
          telefono:         datos.telefono,
          fecha_nacimiento: state.fechaNacimiento || null,
          sistema_salud:    state.sistemaSalud || null,
          tiene_cargas:     state.tieneCargas,
          cargas:           state.cargas,
          precio_total_uf:  state.planSeleccionado?.precio_uf ?? null,
        }),
      })

      const json = await res.json()

      if (!res.ok || !json.id) {
        console.warn('[cotizador] error API:', json)
        setErrorEnvio(
          'Ocurrió un error al guardar tu cotización. Inténtalo nuevamente.'
        )
        setEnviando(false)
        return
      }

      const cotizacionId = json.id

      // Vincular al ejecutivo si aplica
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: ejecutivo } = await supabase
          .from('ejecutivos')
          .select('id')
          .eq('user_id', user.id)
          .eq('activo', true)
          .maybeSingle()

        if (ejecutivo) {
          await supabase.from('cotizaciones_ejecutivo').insert({
            cotizacion_id: cotizacionId,
            ejecutivo_id:  ejecutivo.id,
          })
        }
      }

      limpiarCotizadorOffline()
      router.push(`/cotizar/${producto.slug}/resumen?cotizacion=${cotizacionId}`)

    } catch (err) {
      console.error('[cotizador] excepción:', err)
      setErrorEnvio(
        'Ocurrió un error al guardar tu cotización. Inténtalo nuevamente.'
      )
      setEnviando(false)
    }
  }, [producto, state, router])

  // ── Render del paso actual ────────────────────────────────────────────────
  const renderPaso = () => {
    switch (state.pasoActual) {
      case 1:
        return (
          <PasoSistemaSalud
            sistemaSaludProducto={producto.sistema_salud}
            onNext={handleSistemaSalud}
          />
        )
      case 2:
        return (
          <PasoDatosPersonalesBasicos
            edadMinima={producto.edad_minima}
            edadMaxima={producto.edad_maxima}
            fechaNacimientoInicial={state.fechaNacimiento}
            onNext={handleFechaNacimiento}
            onBack={handleBack}
          />
        )
      case 3:
        return (
          <PasoCargas
            tieneCargas={state.tieneCargas}
            cargas={state.cargas}
            onNext={handleCargas}
            onBack={handleBack}
          />
        )
      case 4:
        return (
          <PasoSeleccionPlan
            productoId={producto.id}
            planPreseleccionado={state.planSeleccionado}
            onNext={handlePlan}
            onBack={handleBack}
          />
        )
      case 5:
        return (
          <PasoContacto
            onSubmit={handleContacto}
            onBack={handleBack}
            enviando={enviando}
            errorEnvio={errorEnvio}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-[60vh] py-8 md:py-12" style={{ backgroundColor: '#f8fafc' }}>
      <div className="max-w-lg mx-auto px-4">

        {/* Banner sin conexión */}
        {!isOnline && (
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4 text-sm font-medium"
            style={{ backgroundColor: '#fef3c7', border: '1px solid #fbbf24', color: '#92400e' }}
            role="alert"
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Sin conexión — Tu progreso se guarda automáticamente
          </div>
        )}

        {/* Modal de restaurar sesión offline */}
        {datosOffline && (
          <div
            className="mb-4 p-4 rounded-2xl border"
            style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}
          >
            <p className="text-sm font-semibold mb-1" style={{ color: '#1b365d' }}>
              Tienes una cotización guardada
            </p>
            <p className="text-xs text-gray-500 mb-3">
              ¿Deseas continuar donde quedaste?
            </p>
            <div className="flex gap-2">
              <button
                onClick={continuarOffline}
                className="flex-1 py-2 rounded-xl text-sm font-bold text-white hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#345fb9' }}
              >
                Continuar
              </button>
              <button
                onClick={empezarNuevo}
                className="flex-1 py-2 rounded-xl text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Empezar de nuevo
              </button>
            </div>
          </div>
        )}

        {/* Nombre del producto */}
        <div className="text-center mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: '#9aaabf' }}>
            Cotizando
          </p>
          <h1 className="text-lg font-black" style={{ color: '#1b365d' }}>
            {producto.nombre}
          </h1>
        </div>

        {/* Barra de progreso */}
        <ProgressBar pasoActual={state.pasoActual} totalPasos={TOTAL_PASOS} saltarCargas={saltarCargas} />

        {/* Tarjeta del paso activo */}
        <div
          className="mt-6 rounded-2xl overflow-hidden"
          style={{
            backgroundColor: '#ffffff',
            boxShadow: '0 4px 24px rgba(27,54,93,0.08)',
            border: '1px solid #e8edf4',
          }}
        >
          <div className="p-6 md:p-8">
            {renderPaso()}
          </div>
          {/* Precio estimado — visible en pasos 1, 2 y 3 */}
          <PrecioEstimado
            producto={producto}
            visible={state.pasoActual <= 3}
          />
        </div>

        {/* Garantías de seguridad */}
        <div className="flex items-center justify-center gap-4 mt-5">
          {[
            { texto: 'Sin compromiso' },
            { texto: '100% seguro' },
            { texto: 'Datos protegidos' },
          ].map(({ texto }) => (
            <div key={texto} className="flex items-center gap-1.5">
              <svg width="10" height="10" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <polyline points="2,7 6,11 12,3" stroke="#a6bf00" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-xs" style={{ color: '#9aaabf' }}>{texto}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
