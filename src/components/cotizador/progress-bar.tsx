// ProgressBar — barra de progreso del cotizador
// Mobile (< sm = 640px): "Paso X de Y" + barra lineal con porcentaje
// Desktop (sm+): círculos numerados con líneas conectoras

// Etiquetas de pasos — 5 pasos con cargas, 4 sin cargas
const PASOS_LABELS_5 = [
  'Sistema de Salud',
  'Tus datos',
  'Cargas',
  'Plan',
  'Contacto',
] as const

const PASOS_LABELS_4 = [
  'Sistema de Salud',
  'Tus datos',
  'Plan',
  'Contacto',
] as const

// Mapea pasoActual real (1,2,4,5) al visual (1,2,3,4) cuando saltarCargas=true
function mapearPasoVisual(pasoActual: number, saltarCargas: boolean): number {
  if (!saltarCargas) return pasoActual
  if (pasoActual <= 2) return pasoActual
  if (pasoActual === 4) return 3
  if (pasoActual === 5) return 4
  return pasoActual
}

interface ProgressBarProps {
  pasoActual: number
  totalPasos: number
  saltarCargas?: boolean
}

export default function ProgressBar({ pasoActual, totalPasos, saltarCargas = false }: ProgressBarProps) {
  const labels = saltarCargas ? PASOS_LABELS_4 : PASOS_LABELS_5
  const totalVisual = saltarCargas ? 4 : totalPasos
  const pasoVisual = mapearPasoVisual(pasoActual, saltarCargas)
  const porcentaje = Math.round((pasoVisual / totalVisual) * 100)

  return (
    <nav aria-label="Progreso del cotizador" className="w-full">

      {/* ── Mobile (< 640px): texto + barra lineal ── */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold" style={{ color: '#9aaabf' }}>
            Paso {pasoVisual} de {totalVisual}
          </p>
          <p className="text-xs font-semibold truncate ml-3" style={{ color: '#345fb9' }}>
            {labels[pasoVisual - 1]}
          </p>
        </div>
        <div
          className="h-1.5 rounded-full overflow-hidden"
          style={{ backgroundColor: '#e8edf4' }}
          role="progressbar"
          aria-valuenow={porcentaje}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progreso: ${porcentaje}%`}
        >
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${porcentaje}%`, backgroundColor: '#345fb9' }}
          />
        </div>
      </div>

      {/* ── Desktop (≥ 640px): círculos con conectores ── */}
      <div className="hidden sm:block">
        {/* Label del paso actual */}
        <p className="text-xs font-semibold uppercase tracking-wider mb-3 text-center" style={{ color: '#9aaabf' }}>
          Paso {pasoVisual} de {totalVisual} —{' '}
          <span style={{ color: '#345fb9' }}>{labels[pasoVisual - 1]}</span>
        </p>

        {/* Indicadores circulares */}
        <ol className="flex items-center gap-0" role="list">
          {labels.slice(0, totalVisual).map((label, idx) => {
            const numero    = idx + 1
            const completado = numero < pasoVisual
            const activo    = numero === pasoVisual

            return (
              <li key={label} className="flex items-center flex-1">
                {/* Círculo */}
                <div className="flex flex-col items-center flex-shrink-0">
                  <div
                    className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all duration-300"
                    style={{
                      backgroundColor: completado ? '#a6bf00' : activo ? '#345fb9' : '#e8edf4',
                      color:           completado || activo ? '#ffffff' : '#9aaabf',
                      boxShadow:       activo ? '0 0 0 3px rgba(52,95,185,0.20)' : 'none',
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

                {/* Línea conectora */}
                {numero < totalVisual && (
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
      </div>
    </nav>
  )
}
