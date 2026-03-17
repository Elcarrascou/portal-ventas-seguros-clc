// Valor de la UF hardcodeado temporalmente
// TODO: Reemplazar con integración a la API del CMF (api.cmfchile.cl)
// Actualizar mensualmente hasta contar con integración automática

/** Valor de la UF en pesos chilenos */
export const VALOR_UF_HOY = 38_654.17

/** Fecha del valor de la UF (YYYY-MM-DD) */
export const FECHA_VALOR_UF = '2026-03-16'

/**
 * Convierte un monto en UF a pesos chilenos redondeado
 */
export function ufAPesos(montoUF: number): number {
  return Math.round(montoUF * VALOR_UF_HOY)
}

/**
 * Formatea pesos chilenos: $38.654
 */
export function formatPesos(pesos: number): string {
  return pesos.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })
}
