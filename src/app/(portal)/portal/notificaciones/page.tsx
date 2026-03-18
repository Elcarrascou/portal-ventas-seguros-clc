// Página completa de notificaciones
// URL: /portal/notificaciones

import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import NotificacionesClient from '@/components/portal/notificaciones-client'

export const metadata: Metadata = { title: 'Notificaciones — Seguros CLC' }

export default async function NotificacionesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data } = await supabase
    .from('notificaciones')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return <NotificacionesClient initialData={data ?? []} />
}
