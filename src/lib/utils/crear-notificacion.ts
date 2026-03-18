// Utilidad server-side para insertar notificaciones
// Usar desde Server Components, Server Actions o Route Handlers

import { createClient } from '@/lib/supabase/server'
import type { TipoNotificacion } from '@/types/seguros'

export async function crearNotificacion({
  userId,
  tipo,
  titulo,
  mensaje,
  metadata,
}: {
  userId: string
  tipo: TipoNotificacion
  titulo: string
  mensaje: string
  metadata?: Record<string, unknown>
}): Promise<void> {
  const supabase = await createClient()
  await supabase.from('notificaciones').insert({
    user_id:  userId,
    tipo,
    titulo,
    mensaje,
    metadata: metadata ?? null,
    leida:    false,
  })
}
