// Constantes y utilidades de UF — compatibles con Client y Server Components
// Para obtener el valor desde Supabase usa src/lib/uf-server.ts

/** Valor fallback de la UF en pesos chilenos (actualizar periódicamente) */
export const VALOR_UF_FALLBACK = 38_654.17

/** @deprecated Usar VALOR_UF_FALLBACK. Mantenido por compatibilidad. */
export const VALOR_UF_HOY = VALOR_UF_FALLBACK

/** Fecha del valor de la UF (YYYY-MM-DD) */
export const FECHA_VALOR_UF = '2026-03-17'

/**
 * Convierte un monto en UF a pesos chilenos redondeado.
 * Acepta un valor de UF opcional; si se omite usa el fallback.
 */
export function ufAPesos(montoUF: number, valorUF = VALOR_UF_FALLBACK): number {
  return Math.round(montoUF * valorUF)
}

/**
 * Formatea pesos chilenos: $38.654
 */
export function formatPesos(pesos: number): string {
  return pesos.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })
}
