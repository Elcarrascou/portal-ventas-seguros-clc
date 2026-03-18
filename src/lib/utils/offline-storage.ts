// Almacenamiento offline del cotizador usando localStorage

const STORAGE_KEY = 'clc_cotizador_offline'

/**
 * Guarda el estado del cotizador en localStorage.
 * Incluye timestamp para detectar sesiones antiguas.
 */
export function guardarCotizadorOffline(estado: object): void {
  try {
    const payload = {
      estado,
      savedAt: new Date().toISOString(),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch (err) {
    console.warn('[offline-storage] No se pudo guardar estado offline', err)
  }
}

/**
 * Carga el estado del cotizador desde localStorage.
 * Retorna null si no hay datos o si son muy antiguos (> 24 horas).
 */
export function cargarCotizadorOffline(): object | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const payload = JSON.parse(raw) as { estado: object; savedAt: string }
    if (!payload.estado || !payload.savedAt) return null

    // Invalidar si tiene más de 24 horas
    const savedAt = new Date(payload.savedAt).getTime()
    const ahora   = Date.now()
    if (ahora - savedAt > 24 * 60 * 60 * 1000) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }

    return payload.estado
  } catch (err) {
    console.warn('[offline-storage] Error al leer estado offline', err)
    return null
  }
}

/**
 * Elimina el estado del cotizador de localStorage.
 */
export function limpiarCotizadorOffline(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (err) {
    console.warn('[offline-storage] Error al limpiar estado offline', err)
  }
}
