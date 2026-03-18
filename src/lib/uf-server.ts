// Utilidades de UF para uso exclusivo en Server Components y Route Handlers
// No importar desde Client Components — usa src/constants/uf.ts en su lugar

import { createClient } from '@/lib/supabase/server'
import { VALOR_UF_FALLBACK } from '@/constants/uf'

/**
 * Obtiene el valor de la UF más reciente desde Supabase.
 * Si falla por cualquier motivo, retorna el fallback hardcodeado.
 */
export async function getUFHoy(): Promise<number> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('valor_uf')
      .select('valor')
      .order('fecha', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error || !data) return VALOR_UF_FALLBACK
    return Number(data.valor)
  } catch {
    return VALOR_UF_FALLBACK
  }
}
