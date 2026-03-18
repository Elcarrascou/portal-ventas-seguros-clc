'use client'
// Hook para gestionar notificaciones con Supabase Realtime

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Notificacion } from '@/types/seguros'

export function useNotificaciones() {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([])
  const [userId, setUserId]                 = useState<string | null>(null)
  const [cargando, setCargando]             = useState(true)

  const noLeidas = notificaciones.filter((n) => !n.leida).length

  // Cargar usuario + notificaciones iniciales
  useEffect(() => {
    const supabase = createClient()

    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setCargando(false); return }
      setUserId(user.id)

      const { data } = await supabase
        .from('notificaciones')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)

      setNotificaciones((data as Notificacion[]) ?? [])
      setCargando(false)

      // Suscripción Realtime — vercel-react-best-practices: client-swr-dedup
      const channel = supabase
        .channel('notificaciones')
        .on(
          'postgres_changes',
          {
            event:  'INSERT',
            schema: 'public',
            table:  'notificaciones',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            setNotificaciones((prev) => [payload.new as Notificacion, ...prev])
          }
        )
        .on(
          'postgres_changes',
          {
            event:  'UPDATE',
            schema: 'public',
            table:  'notificaciones',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            setNotificaciones((prev) =>
              prev.map((n) => n.id === payload.new.id ? payload.new as Notificacion : n)
            )
          }
        )
        .on(
          'postgres_changes',
          {
            event:  'DELETE',
            schema: 'public',
            table:  'notificaciones',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            setNotificaciones((prev) => prev.filter((n) => n.id !== payload.old.id))
          }
        )
        .subscribe()

      return () => { supabase.removeChannel(channel) }
    }

    const cleanup = init()
    return () => { cleanup.then((fn) => fn?.()) }
  }, [])

  const marcarLeida = useCallback(async (id: string) => {
    const supabase = createClient()
    // Optimistic update
    setNotificaciones((prev) =>
      prev.map((n) => n.id === id ? { ...n, leida: true } : n)
    )
    await supabase
      .from('notificaciones')
      .update({ leida: true })
      .eq('id', id)
      .eq('user_id', userId ?? '')
  }, [userId])

  const marcarTodasLeidas = useCallback(async () => {
    if (!userId) return
    const supabase = createClient()
    // Optimistic update
    setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })))
    await supabase
      .from('notificaciones')
      .update({ leida: true })
      .eq('user_id', userId)
      .eq('leida', false)
  }, [userId])

  const eliminarLeidas = useCallback(async () => {
    if (!userId) return
    const supabase = createClient()
    setNotificaciones((prev) => prev.filter((n) => !n.leida))
    await supabase
      .from('notificaciones')
      .delete()
      .eq('user_id', userId)
      .eq('leida', true)
  }, [userId])

  return { notificaciones, noLeidas, cargando, marcarLeida, marcarTodasLeidas, eliminarLeidas }
}
