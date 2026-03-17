// ProgressBar — Server Component
// Barra de progreso visual para el flujo del cotizador

// Etiquetas de pasos — constante de configuración de UI
const PASOS_LABELS = [
  'Sistema de Salud',
  'Tus datos',
  'Cargas',
  'Plan',
  'Contacto',
] as const

interface ProgressBarProps {
  pasoActual: number
  totalPasos: number
}

export default function ProgressBar({ pasoActual, totalPasos }: ProgressBarProps) {
  return (
    <nav aria-label="Progreso del cotizador" className="w-full">
      {/* Nombre del paso actual */}
      <p className="text-xs font-semibold uppercase tracking-wider mb-3 text-center" style={{ color: '#9aaabf' }}>
        Paso {pasoActual} de {totalPasos} —{' '}
        <span style={{ color: '#345fb9' }}>{PASOS_LABELS[pasoActual - 1]}</span>
      </p>

      {/* Indicadores */}
      <ol className="flex items-center gap-0" role="list">
        {PASOS_LABELS.slice(0, totalPasos).map((label, idx) => {
          const numero = idx + 1
          const completado = numero < pasoActual
          const activo = numero === pasoActual

          return (
            <li key={label} className="flex items-center flex-1">
              {/* Círculo del paso */}
              <div className="flex flex-col items-center flex-shrink-0">
                <div
                  className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all duration-300"
                  style={{
                    backgroundColor: completado
                      ? '#a6bf00'
                      : activo
                      ? '#345fb9'
                      : '#e8edf4',
                    color: completado || activo ? '#ffffff' : '#9aaabf',
                    boxShadow: activo ? '0 0 0 3px rgba(52,95,185,0.20)' : 'none',
                  }}
                  aria-current={activo ? 'step' : undefined}
                  aria-label={`${label}${completado ? ' (completado)' : activo ? ' (actual)' : ''}`}
                >
                  {completado ? (
                    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <polyline points="2,7 6,11 12,3" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    numero
                  )}
                </div>
              </div>

              {/* Línea conectora (no mostrar después del último paso) */}
              {numero < totalPasos && (
                <div
                  className="flex-1 h-0.5 mx-1 rounded-full transition-all duration-300"
                  style={{ backgroundColor: completado ? '#a6bf00' : '#e8edf4' }}
                  aria-hidden="true"
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
