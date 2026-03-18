// Servicio de envío de emails via Supabase Edge Function
import { createClient } from '@/lib/supabase/client'

/**
 * Envía un email usando la Edge Function 'enviar-email' de Supabase.
 * Devuelve true si fue enviado con éxito, false en caso contrario.
 * Nunca lanza excepciones — el email es best-effort.
 */
export async function enviarEmail(
  para: string,
  asunto: string,
  html: string,
): Promise<boolean> {
  try {
    const supabase = createClient()
    const { error } = await supabase.functions.invoke('enviar-email', {
      body: { para, asunto, html },
    })
    if (error) {
      console.warn('[enviarEmail] Error al invocar Edge Function:', error.message)
      return false
    }
    return true
  } catch (err) {
    console.warn('[enviarEmail] Error inesperado:', err)
    return false
  }
}
