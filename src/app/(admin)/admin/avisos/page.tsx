// Gestión de avisos del portal
// URL: /admin/avisos

import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import AvisosClient from '@/components/admin/avisos-client'

export const metadata: Metadata = { title: 'Avisos Portal — Admin CLC' }

export type AvisoPortal = {
  id: string
  titulo: string
  contenido: string
  tipo: string
  fecha_inicio: string | null
  fecha_fin: string | null
  activo: boolean
  solo_primera_vez: boolean
  created_at: string
}

export default async function AvisosPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('avisos_portal')
    .select('id, titulo, contenido, tipo, fecha_inicio, fecha_fin, activo, solo_primera_vez, created_at')
    .order('created_at', { ascending: false })

  const initialData = (data ?? []) as AvisoPortal[]

  return <AvisosClient initialData={initialData} />
}
