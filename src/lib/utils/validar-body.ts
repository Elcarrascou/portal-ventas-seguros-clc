/**
 * Verifica que un valor sea string no vacío
 */
export function esStringValido(valor: unknown): valor is string {
  return typeof valor === 'string' && valor.trim().length > 0
}

/**
 * Verifica que un valor sea boolean
 */
export function esBoolean(valor: unknown): valor is boolean {
  return typeof valor === 'boolean'
}

/**
 * Verifica que un valor sea número positivo
 */
export function esNumeroPositivo(valor: unknown): valor is number {
  return typeof valor === 'number' && isFinite(valor) && valor >= 0
}

/**
 * Verifica que un valor sea string si está presente (campo opcional)
 */
export function esStringOpcional(valor: unknown): boolean {
  return valor === undefined || valor === null || typeof valor === 'string'
}
