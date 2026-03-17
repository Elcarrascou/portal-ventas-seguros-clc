// Utilidades para RUT chileno — formato y validación

/**
 * Formatea un RUT al estilo estándar: 12.345.678-9
 * Acepta RUT con o sin puntos y guión
 */
export function formatRut(rut: string): string {
  const limpio = rut.replace(/\./g, '').replace(/-/g, '').trim()
  if (limpio.length < 2) return limpio
  const cuerpo = limpio.slice(0, -1)
  const verificador = limpio.slice(-1)
  const cuerpoFormateado = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${cuerpoFormateado}-${verificador}`
}

/**
 * Valida un RUT chileno usando el algoritmo módulo 11
 * Acepta formatos: 12345678-9 | 12.345.678-9 | 123456789
 */
export function validateRut(rut: string): boolean {
  const limpio = rut.replace(/\./g, '').replace(/-/g, '').trim().toUpperCase()
  if (limpio.length < 2) return false

  const cuerpo = limpio.slice(0, -1)
  const verificador = limpio.slice(-1)

  // El cuerpo debe ser numérico
  if (!/^\d+$/.test(cuerpo)) return false
  // El verificador debe ser dígito o K
  if (!/^[\dK]$/.test(verificador)) return false

  // Algoritmo módulo 11
  let suma = 0
  let multiplicador = 2

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i]) * multiplicador
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1
  }

  const resto = suma % 11
  const digitoEsperado = 11 - resto

  let digitoChar: string
  if (digitoEsperado === 11) {
    digitoChar = '0'
  } else if (digitoEsperado === 10) {
    digitoChar = 'K'
  } else {
    digitoChar = digitoEsperado.toString()
  }

  return verificador === digitoChar
}
