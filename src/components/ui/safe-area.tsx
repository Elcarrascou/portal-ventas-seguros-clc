// SafeArea — Componentes para respetar zonas seguras de dispositivos
// (notch iPhone, barra de inicio Android, etc.)
// Usa las variables CSS env() estándar

/**
 * Padding inferior para la safe area (iPhone, Android con gesture nav)
 * Úsalo en: bottom nav, formularios al fondo, modales
 */
export function SafeAreaBottom({ className = '' }: { className?: string }) {
  return (
    <div
      className={className}
      style={{ height: 'env(safe-area-inset-bottom, 0px)' }}
      aria-hidden="true"
    />
  )
}

/**
 * Wrapper que agrega padding-bottom = safe area + valor extra
 * @param extra  pixels adicionales sobre el safe area (ej. 60 para bottom nav)
 */
export function SafeAreaPaddingBottom({
  extra = 0,
  className = '',
  children,
}: {
  extra?: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={className}
      style={{ paddingBottom: `calc(env(safe-area-inset-bottom, 0px) + ${extra}px)` }}
    >
      {children}
    </div>
  )
}
