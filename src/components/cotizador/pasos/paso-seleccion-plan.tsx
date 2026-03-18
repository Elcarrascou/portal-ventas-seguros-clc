'use client'

// Paso 4 — Selección de plan
// Fetcha planes desde Supabase (browser client) para el producto actual
import { useState, useEffect, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Plan } from '@/types/seguros'
import { VALOR_UF_HOY, ufAPesos, formatPesos } from '@/constants/uf'

interface PasoSeleccionPlanProps {
  productoId: string
  planPreseleccionado: Plan | null
  onNext: (plan: Plan) => void
  onBack: () => void
}

export default function PasoSeleccionPlan({
  productoId,
  planPreseleccionado,
  onNext,
  onBack,
}: PasoSeleccionPlanProps) {
  const [planes, setPlanes] = useState<Plan[]>([])
  const [cargando, setCargando] = useState(true)
  const [errorFetch, setErrorFetch] = useState<string | null>(null)
  const [planSeleccionado, setPlanSeleccionado] = useState<Plan | null>(planPreseleccionado)
  const [errorSeleccion, setErrorSeleccion] = useState<string | null>(null)
  const preseleccionAplicada = useRef(false)

  useEffect(() => {
    const fetchPlanes = async () => {
      setCargando(true)
      setErrorFetch(null)
      const supabase = createClient()
      const { data, error } = await supabase
        .from('planes')
        .select('*')
        .eq('producto_id', productoId)
        .eq('activo', true)
        .order('orden', { ascending: true })

      if (error) {
        setErrorFetch('No pudimos cargar los planes. Intenta nuevamente.')
        setCargando(false)
        return
      }

      const planesData = (data as Plan[]) ?? []
      setPlanes(planesData)

      // Preseleccionar si viene del URL o si solo hay un plan
      if (!preseleccionAplicada.current) {
        preseleccionAplicada.current = true
        if (planPreseleccionado) {
          setPlanSeleccionado(planPreseleccionado)
        } else if (planesData.length === 1) {
          setPlanSeleccionado(planesData[0])
        }
      }

      setCargando(false)
    }

    fetchPlanes()
  }, [productoId, planPreseleccionado])

  const handleContinuar = useCallback(() => {
    if (!planSeleccionado) {
      setErrorSeleccion('Selecciona un plan para continuar')
      return
    }
    onNext(planSeleccionado)
  }, [planSeleccionado, onNext])

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <div
          className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: '#345fb9', borderTopColor: 'transparent' }}
          role="status"
          aria-label="Cargando planes"
        />
        <p className="text-sm" style={{ color: '#9aaabf' }}>Cargando planes disponibles...</p>
      </div>
    )
  }

  if (errorFetch) {
    return (
      <div className="text-center py-8">
        <p className="text-sm mb-4" style={{ color: '#ef4444' }}>{errorFetch}</p>
        <button
          onClick={() => { preseleccionAplicada.current = false; setCargando(true) }}
          className="text-sm font-semibold underline"
          style={{ color: '#345fb9' }}
        >
          Reintentar
        </button>
      </div>
    )
  }

  if (planes.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm" style={{ color: '#9aaabf' }}>
          No hay planes disponibles para este seguro por el momento.
        </p>
        <button
          onClick={onBack}
          className="mt-4 flex items-center gap-1.5 px-5 py-3 rounded-full text-sm font-medium mx-auto transition-all duration-150"
          style={{ border: '1.5px solid #e8edf4', color: '#5a6e8a' }}
        >
          Volver
        </button>
      </div>
    )
  }

  // Plan único — mostrar precio muy prominente
  if (planes.length === 1) {
    const plan = planes[0]
    const pesos = ufAPesos(plan.precio_uf)
    const coberturas = Array.isArray(plan.coberturas) ? plan.coberturas : []
    const seleccionado = planSeleccionado?.id === plan.id

    return (
      <div>
        <h2 className="text-xl font-black mb-1" style={{ color: '#1b365d' }}>
          Tu plan
        </h2>
        <p className="text-sm mb-6" style={{ color: '#9aaabf' }}>
          Este seguro incluye un plan con todas las coberturas
        </p>

        {/* Precio prominente */}
        <div
          className="rounded-2xl p-5 mb-5 text-center"
          style={{ backgroundColor: '#f8fafc', border: seleccionado ? '2px solid #a6bf00' : '1.5px solid #e8edf4' }}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: '#9aaabf' }}>
            Prima mensual
          </p>
          <p className="font-black leading-none mb-1" style={{ fontSize: 28, color: '#1b365d' }}>
            {plan.precio_uf.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} UF
          </p>
          <p className="text-sm" style={{ color: '#9aaabf' }}>
            (~{formatPesos(pesos)}/mes · UF {VALOR_UF_HOY.toLocaleString('es-CL')})
          </p>
          {plan.nombre && (
            <p className="text-sm font-semibold mt-2" style={{ color: '#345fb9' }}>{plan.nombre}</p>
          )}
          {coberturas.length > 0 && (
            <ul className="flex flex-col gap-1.5 mt-4 text-left">
              {coberturas.slice(0, 5).map((cob, i) => (
                <li key={i} className="flex items-start gap-2 text-xs" style={{ color: '#1b365d' }}>
                  <svg width="12" height="12" viewBox="0 0 14 14" fill="none" className="mt-0.5 flex-shrink-0" aria-hidden="true">
                    <polyline points="2,7 6,11 12,3" stroke="#a6bf00" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {cob}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex gap-3">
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
            Continuar con este plan
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-xl font-black mb-1" style={{ color: '#1b365d' }}>
        Elige tu plan
      </h2>
      <p className="text-sm mb-6" style={{ color: '#9aaabf' }}>
        Selecciona la cobertura que mejor se adapta a ti
      </p>

      {/* Cards de planes */}
      <div className={`grid gap-3 mb-5 ${planes.length >= 3 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {planes.map(plan => {
          const seleccionado = planSeleccionado?.id === plan.id
          const coberturas = Array.isArray(plan.coberturas) ? plan.coberturas : []

          return (
            <button
              key={plan.id}
              onClick={() => { setPlanSeleccionado(plan); setErrorSeleccion(null) }}
              className="text-left w-full rounded-2xl p-4 transition-all duration-150 active:scale-[0.99]"
              style={{
                border: seleccionado ? '2px solid #a6bf00' : '1.5px solid #e8edf4',
                backgroundColor: seleccionado ? 'rgba(166,191,0,0.04)' : '#f8fafc',
                boxShadow: seleccionado ? '0 0 0 3px rgba(166,191,0,0.12)' : 'none',
              }}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-bold text-base" style={{ color: '#1b365d' }}>
                    {plan.nombre}
                  </p>
                  {plan.descripcion && (
                    <p className="text-xs mt-0.5" style={{ color: '#9aaabf' }}>
                      {plan.descripcion}
                    </p>
                  )}
                </div>
                {/* Indicador de selección */}
                <div
                  className="flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center ml-3 mt-0.5 transition-all duration-150"
                  style={{
                    borderColor: seleccionado ? '#a6bf00' : '#e8edf4',
                    backgroundColor: seleccionado ? '#a6bf00' : 'transparent',
                  }}
                >
                  {seleccionado && (
                    <svg width="11" height="11" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <polyline points="2,7 6,11 12,3" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </div>

              {/* Precio */}
              <div className="flex items-baseline gap-1 mb-3">
                <span className="text-2xl font-black" style={{ color: '#a6bf00' }}>
                  {plan.precio_uf.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
                </span>
                <span className="text-sm" style={{ color: '#5a6e8a' }}>UF / mes</span>
              </div>

              {/* Coberturas */}
              {coberturas.length > 0 && (
                <ul className="flex flex-col gap-1.5">
                  {coberturas.slice(0, 4).map((cob, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs" style={{ color: '#1b365d' }}>
                      <svg width="12" height="12" viewBox="0 0 14 14" fill="none" className="mt-0.5 flex-shrink-0" aria-hidden="true">
                        <polyline points="2,7 6,11 12,3" stroke="#a6bf00" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {cob}
                    </li>
                  ))}
                  {coberturas.length > 4 && (
                    <li className="text-xs" style={{ color: '#9aaabf' }}>
                      +{coberturas.length - 4} coberturas más
                    </li>
                  )}
                </ul>
              )}
            </button>
          )
        })}
      </div>

      {errorSeleccion && (
        <p className="text-sm mb-3" style={{ color: '#ef4444' }}>{errorSeleccion}</p>
      )}

      {/* Acciones */}
      <div className="flex gap-3">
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
          disabled={!planSeleccionado}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-105 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ backgroundColor: '#345fb9' }}
        >
          Continuar con este plan
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
