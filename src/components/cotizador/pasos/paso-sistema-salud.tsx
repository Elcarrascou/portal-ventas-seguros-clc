'use client'

// Paso 1 — Selección de sistema de salud
// Si el producto es solo fonasa o isapre, avanza automático al montar
import { useEffect, useRef } from 'react'
import type { SistemaSalud } from '@/types/seguros'

interface PasoSistemaSaludProps {
  sistemaSaludProducto: SistemaSalud
  onNext: (sistemaSalud: 'fonasa' | 'isapre') => void
}

export default function PasoSistemaSalud({ sistemaSaludProducto, onNext }: PasoSistemaSaludProps) {
  const autoAvanzado = useRef(false)

  // Si el producto es exclusivo de un sistema, avanzar automáticamente
  useEffect(() => {
    if (sistemaSaludProducto !== 'ambos' && !autoAvanzado.current) {
      autoAvanzado.current = true
      onNext(sistemaSaludProducto as 'fonasa' | 'isapre')
    }
  }, [sistemaSaludProducto, onNext])

  // Si no es 'ambos', el efecto avanza; mostrar loading momentáneo
  if (sistemaSaludProducto !== 'ambos') {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#345fb9', borderTopColor: 'transparent' }} />
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-xl font-black mb-1" style={{ color: '#1b365d' }}>
        ¿A qué sistema de salud perteneces?
      </h2>
      <p className="text-sm mb-7" style={{ color: '#9aaabf' }}>
        Selecciona tu sistema para mostrarte las coberturas correctas
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Card FONASA */}
        <button
          onClick={() => onNext('fonasa')}
          className="group flex flex-col items-center gap-4 p-6 rounded-2xl text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          style={{
            border: '2px solid #e8edf4',
            backgroundColor: '#f8fafc',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = '#345fb9'
            e.currentTarget.style.backgroundColor = 'rgba(52,95,185,0.04)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = '#e8edf4'
            e.currentTarget.style.backgroundColor = '#f8fafc'
          }}
        >
          {/* Ícono */}
          <div
            className="flex items-center justify-center w-14 h-14 rounded-2xl"
            style={{ backgroundColor: 'rgba(52,95,185,0.10)', color: '#345fb9' }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <div>
            <p className="font-black text-base" style={{ color: '#1b365d' }}>FONASA</p>
            <p className="text-sm mt-0.5" style={{ color: '#5a6e8a' }}>Soy usuario de FONASA</p>
          </div>
          <div
            className="flex items-center gap-1.5 text-xs font-semibold mt-auto px-3 py-1.5 rounded-full"
            style={{ backgroundColor: 'rgba(52,95,185,0.08)', color: '#345fb9' }}
          >
            Seleccionar
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
        </button>

        {/* Card ISAPRE */}
        <button
          onClick={() => onNext('isapre')}
          className="group flex flex-col items-center gap-4 p-6 rounded-2xl text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          style={{
            border: '2px solid #e8edf4',
            backgroundColor: '#f8fafc',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = '#345fb9'
            e.currentTarget.style.backgroundColor = 'rgba(52,95,185,0.04)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = '#e8edf4'
            e.currentTarget.style.backgroundColor = '#f8fafc'
          }}
        >
          {/* Ícono */}
          <div
            className="flex items-center justify-center w-14 h-14 rounded-2xl"
            style={{ backgroundColor: 'rgba(52,95,185,0.10)', color: '#345fb9' }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="7" width="20" height="14" rx="2" />
              <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
              <line x1="12" y1="12" x2="12" y2="16" />
              <line x1="10" y1="14" x2="14" y2="14" />
            </svg>
          </div>
          <div>
            <p className="font-black text-base" style={{ color: '#1b365d' }}>ISAPRE</p>
            <p className="text-sm mt-0.5" style={{ color: '#5a6e8a' }}>Tengo Isapre vigente</p>
          </div>
          <div
            className="flex items-center gap-1.5 text-xs font-semibold mt-auto px-3 py-1.5 rounded-full"
            style={{ backgroundColor: 'rgba(52,95,185,0.08)', color: '#345fb9' }}
          >
            Seleccionar
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
        </button>
      </div>
    </div>
  )
}
