'use client'

// Paso 3 — Selección de cargas familiares
import { useState, useCallback } from 'react'
import type { Carga } from '@/types/seguros'

interface PasoCargasProps {
  tieneCargas: boolean
  cargas: Carga[]
  onNext: (tieneCargas: boolean, cargas: Carga[]) => void
  onBack: () => void
}

export default function PasoCargas({
  tieneCargas: tieneCargasInicial,
  cargas: cargasIniciales,
  onNext,
  onBack,
}: PasoCargasProps) {
  const [opcion, setOpcion] = useState<'solo' | 'familia'>(
    tieneCargasInicial ? 'familia' : 'solo'
  )
  const [cargas, setCargas] = useState<Carga[]>(cargasIniciales)
  const [tipoCarga, setTipoCarga] = useState<'conyuge' | 'hijo'>('conyuge')
  const [edadCarga, setEdadCarga] = useState('')
  const [errorCarga, setErrorCarga] = useState<string | null>(null)

  const agregarCarga = useCallback(() => {
    const edad = parseInt(edadCarga)
    if (isNaN(edad) || edad < 0 || edad > 99) {
      setErrorCarga('Ingresa una edad válida entre 0 y 99 años')
      return
    }
    if (tipoCarga === 'conyuge' && cargas.some(c => c.tipo === 'conyuge')) {
      setErrorCarga('Solo puedes agregar un cónyuge')
      return
    }
    setCargas(prev => [...prev, { tipo: tipoCarga, edad }])
    setEdadCarga('')
    setErrorCarga(null)
  }, [tipoCarga, edadCarga, cargas])

  const eliminarCarga = useCallback((index: number) => {
    setCargas(prev => prev.filter((_, i) => i !== index))
  }, [])

  const handleContinuar = useCallback(() => {
    if (opcion === 'familia' && cargas.length === 0) {
      setErrorCarga('Agrega al menos una carga o elige "Solo yo"')
      return
    }
    onNext(opcion === 'familia', opcion === 'familia' ? cargas : [])
  }, [opcion, cargas, onNext])

  const TIPO_LABEL: Record<Carga['tipo'], string> = {
    conyuge: 'Cónyuge',
    hijo: 'Hijo/a',
  }

  return (
    <div>
      <h2 className="text-xl font-black mb-1" style={{ color: '#1b365d' }}>
        ¿Tienes cargas que asegurar?
      </h2>
      <p className="text-sm mb-7" style={{ color: '#9aaabf' }}>
        Puedes incluir a tu cónyuge e hijos en el mismo seguro
      </p>

      {/* Opciones principales */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[
          { valor: 'solo', icono: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          ), label: 'Solo yo' },
          { valor: 'familia', icono: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
            </svg>
          ), label: 'Yo y mi familia' },
        ].map(({ valor, icono, label }) => (
          <button
            key={valor}
            onClick={() => { setOpcion(valor as 'solo' | 'familia'); setErrorCarga(null) }}
            className="flex flex-col items-center gap-3 p-5 rounded-2xl transition-all duration-150 active:scale-[0.97]"
            style={{
              border: opcion === valor ? '2px solid #345fb9' : '2px solid #e8edf4',
              backgroundColor: opcion === valor ? 'rgba(52,95,185,0.05)' : '#f8fafc',
            }}
          >
            <div
              className="flex items-center justify-center w-12 h-12 rounded-xl"
              style={{
                backgroundColor: opcion === valor ? 'rgba(52,95,185,0.12)' : '#e8edf4',
                color: opcion === valor ? '#345fb9' : '#9aaabf',
              }}
            >
              {icono}
            </div>
            <span className="text-sm font-bold" style={{ color: opcion === valor ? '#1b365d' : '#9aaabf' }}>
              {label}
            </span>
            {opcion === valor && (
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#345fb9' }}
              >
                <svg width="10" height="10" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <polyline points="2,7 6,11 12,3" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Formulario de cargas */}
      {opcion === 'familia' && (
        <div
          className="rounded-2xl p-4 mb-4"
          style={{ backgroundColor: '#f8fafc', border: '1px solid #e8edf4' }}
        >
          <p className="text-sm font-semibold mb-3" style={{ color: '#1b365d' }}>
            Agregar integrante
          </p>

          <div className="flex gap-2 mb-3">
            {/* Tipo de carga */}
            <select
              value={tipoCarga}
              onChange={e => setTipoCarga(e.target.value as 'conyuge' | 'hijo')}
              className="flex-1 px-3 py-2.5 rounded-xl text-sm outline-none transition-all duration-150"
              style={{ border: '1.5px solid #e8edf4', color: '#1b365d', backgroundColor: '#fff' }}
            >
              <option value="conyuge">Cónyuge</option>
              <option value="hijo">Hijo/a</option>
            </select>
            {/* Edad */}
            <input
              type="number"
              min="0"
              max="99"
              value={edadCarga}
              onChange={e => { setEdadCarga(e.target.value); setErrorCarga(null) }}
              placeholder="Edad"
              className="w-24 px-3 py-2.5 rounded-xl text-sm outline-none transition-all duration-150"
              style={{ border: '1.5px solid #e8edf4', color: '#1b365d', backgroundColor: '#fff' }}
              onKeyDown={e => { if (e.key === 'Enter') agregarCarga() }}
            />
            {/* Botón agregar */}
            <button
              onClick={agregarCarga}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-bold text-white transition-all duration-150 active:scale-[0.97]"
              style={{ backgroundColor: '#a6bf00' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Agregar
            </button>
          </div>

          {errorCarga && (
            <p className="text-xs mb-2" style={{ color: '#ef4444' }}>{errorCarga}</p>
          )}

          {/* Lista de cargas */}
          {cargas.length > 0 && (
            <ul className="flex flex-col gap-2" aria-label="Cargas agregadas">
              {cargas.map((carga, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between px-3 py-2 rounded-xl"
                  style={{ backgroundColor: '#fff', border: '1px solid #e8edf4' }}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(52,95,185,0.10)', color: '#345fb9' }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </div>
                    <span className="text-sm font-medium" style={{ color: '#1b365d' }}>
                      {TIPO_LABEL[carga.tipo]} · {carga.edad} años
                    </span>
                  </div>
                  <button
                    onClick={() => eliminarCarga(idx)}
                    className="text-xs transition-colors hover:opacity-70"
                    style={{ color: '#9aaabf' }}
                    aria-label={`Eliminar ${TIPO_LABEL[carga.tipo]}`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Acciones */}
      <div className="flex gap-3 mt-2">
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
