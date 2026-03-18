// Utilidad para validar serie de cédula de identidad con el Registro Civil de Chile

/**
 * Valida el número de serie de una cédula de identidad chilena
 * contra la API del Registro Civil.
 * Si la API no está disponible, retorna true para no bloquear el flujo.
 */
export async function validarSerieCI(rut: string, serie: string): Promise<boolean> {
  try {
    const rutLimpio = rut.replace(/\./g, '').replace(/-/g, '').toUpperCase()
    const serieLimpia = serie.trim().toUpperCase()

    const url = new URL('https://api.registrocivil.cl/v1/validar')
    url.searchParams.set('rut', rutLimpio)
    url.searchParams.set('serie', serieLimpia)

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(5000), // timeout 5 segundos
    })

    if (!res.ok) {
      // Si el servidor responde con error (403, 404, etc.) no bloquear el flujo
      console.warn(`[validarSerieCI] API respondió ${res.status} — se omite validación`)
      return true
    }

    const json = await res.json() as { valido?: boolean; valid?: boolean }
    return json.valido ?? json.valid ?? true

  } catch (err) {
    // Red no disponible, timeout, CORS, etc. — no bloquear el flujo
    console.warn('[validarSerieCI] API no disponible — se omite validación', err)
    return true
  }
}

/**
 * Valida el formato local del número de serie de la CI:
 * solo dígitos o letras, entre 8 y 9 caracteres.
 */
export function validarFormatoSerieCI(serie: string): boolean {
  const limpia = serie.trim()
  return /^[A-Za-z0-9]{8,9}$/.test(limpia)
}
