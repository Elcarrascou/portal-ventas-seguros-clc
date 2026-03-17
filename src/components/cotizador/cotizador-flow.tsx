'use client'

// CotizadorFlow — Orquestador principal del flujo de cotización
// Maneja el estado global y renderiza el paso actual
import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Producto, Plan, Carga } from '@/types/seguros'
import ProgressBar from '@/components/cotizador/progress-bar'
import PasoSistemaSalud from '@/components/cotizador/pasos/paso-sistema-salud'
import PasoDatosPersonalesBasicos from '@/components/cotizador/pasos/paso-datos-personales-basicos'
import PasoCargas from '@/components/cotizador/pasos/paso-cargas'
import PasoSeleccionPlan from '@/components/cotizador/pasos/paso-seleccion-plan'
import PasoContacto from '@/components/cotizador/pasos/paso-contacto'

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
}

// ─────────────────────────────────────────────
// Props del componente
// ─────────────────────────────────────────────
interface CotizadorFlowProps {
  producto: Producto
  planPreseleccionado: Plan | null
}

const TOTAL_PASOS = 5

export default function CotizadorFlow({ producto, planPreseleccionado }: CotizadorFlowProps) {
  const router = useRouter()

  const [state, setState] = useState<CotizadorState>({
    pasoActual: 1,
    sistemaSalud: '',
    fechaNacimiento: '',
    tieneCargas: false,
    cargas: [],
    planSeleccionado: planPreseleccionado,
  })

  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null)

  // ── Handlers de avance (useCallback para estabilidad en useEffect de hijos) ──
  const handleSistemaSalud = useCallback((sistemaSalud: 'fonasa' | 'isapre') => {
    setState(s => ({ ...s, sistemaSalud, pasoActual: 2 }))
  }, [])

  const handleFechaNacimiento = useCallback((fechaNacimiento: string) => {
    setState(s => ({ ...s, fechaNacimiento, pasoActual: 3 }))
  }, [])

  const handleCargas = useCallback((tieneCargas: boolean, cargas: Carga[]) => {
    setState(s => ({ ...s, tieneCargas, cargas, pasoActual: 4 }))
  }, [])

  const handlePlan = useCallback((planSeleccionado: Plan) => {
    setState(s => ({ ...s, planSeleccionado, pasoActual: 5 }))
  }, [])

  const handleBack = useCallback(() => {
    setState(s => ({ ...s, pasoActual: Math.max(1, s.pasoActual - 1) }))
  }, [])

  // ── Envío final: guardar en Supabase y redirigir ──
  const handleContacto = useCallback(async (datos: DatosContacto) => {
    setEnviando(true)
    setErrorEnvio(null)

    const supabase = createClient()

    const { data, error } = await supabase
      .from('cotizaciones')
      .insert({
        producto_id: producto.id,
        plan_id: state.planSeleccionado?.id ?? null,
        nombre: datos.nombre,
        apellido: datos.apellido,
        rut: datos.rut,
        email: datos.email,
        telefono: datos.telefono,
        fecha_nacimiento: state.fechaNacimiento || null,
        sistema_salud: state.sistemaSalud || null,
        tiene_cargas: state.tieneCargas,
        cargas: state.cargas,
        precio_total_uf: state.planSeleccionado?.precio_uf ?? null,
        estado: 'pendiente',
      })
      .select('id')
      .single()

    if (error || !data) {
      setErrorEnvio('Ocurrió un error al guardar tu cotización. Inténtalo nuevamente.')
      setEnviando(false)
      return
    }

    router.push(`/cotizar/${producto.slug}/resumen?cotizacion=${data.id}`)
  }, [producto, state, router])

  // ── Render del paso actual ──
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
        <ProgressBar pasoActual={state.pasoActual} totalPasos={TOTAL_PASOS} />

        {/* Tarjeta del paso activo */}
        <div
          className="mt-6 rounded-2xl p-6 md:p-8"
          style={{
            backgroundColor: '#ffffff',
            boxShadow: '0 4px 24px rgba(27,54,93,0.08)',
            border: '1px solid #e8edf4',
          }}
        >
          {renderPaso()}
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
