'use client'
// Modal de avisos del portal al iniciar sesión
// Muestra avisos no vistos, uno por uno

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

type AvisoPortal = {
  id: string
  titulo: string
  contenido: string
  tipo: 'informativo' | 'alerta' | 'urgente'
  solo_primera_vez: boolean
}

const TIPO_CFG = {
  informativo: { label: 'Informativo', bg: '#dce8f5', color: '#345fb9', icon: '💬' },
  alerta:      { label: 'Alerta',      bg: '#fff3cd', color: '#b45309', icon: '⚠️' },
  urgente:     { label: 'Urgente',     bg: '#fee2e2', color: '#b91c1c', icon: '🚨' },
}

export default function AvisosPopup() {
  const [avisosPendientes, setAvisosPendientes] = useState<AvisoPortal[]>([])
  const [indice, setIndice]   = useState(0)
  const [marcando, setMarcando] = useState(false)

  useEffect(() => {
    const supabase = createClient()

    async function cargar() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const hoy = new Date().toISOString().split('T')[0]

      // Avisos activos y vigentes
      const { data: avisos } = await supabase
        .from('avisos_portal')
        .select('id, titulo, contenido, tipo, solo_primera_vez, fecha_inicio, fecha_fin')
        .eq('activo', true)
        .or(`fecha_inicio.is.null,fecha_inicio.lte.${hoy}`)
        .or(`fecha_fin.is.null,fecha_fin.gte.${hoy}`)
        .order('created_at', { ascending: false })

      if (!avisos || avisos.length === 0) return

      // Filtrar los ya vistos
      const avisosIds = avisos.map((a) => a.id)
      const { data: vistos } = await supabase
        .from('avisos_vistos')
        .select('aviso_id')
        .eq('user_id', user.id)
        .in('aviso_id', avisosIds)

      const vistosSet = new Set((vistos ?? []).map((v) => v.aviso_id))

      const pendientes = avisos.filter((a) => !vistosSet.has(a.id)) as AvisoPortal[]
      setAvisosPendientes(pendientes)
    }

    cargar()
  }, [])

  async function handleEntendido() {
    const aviso = avisosPendientes[indice]
    if (!aviso) return

    setMarcando(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      await supabase.from('avisos_vistos').upsert({
        aviso_id: aviso.id,
        user_id:  user.id,
      }, { onConflict: 'aviso_id,user_id' })
    }

    setMarcando(false)

    if (indice + 1 < avisosPendientes.length) {
      setIndice((i) => i + 1)
    } else {
      setAvisosPendientes([])
    }
  }

  const aviso = avisosPendientes[indice]
  if (!aviso) return null

  const cfg = TIPO_CFG[aviso.tipo] ?? TIPO_CFG.informativo

  return (
    /* Overlay */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="aviso-titulo"
    >
      {/* Card */}
      <div
        className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: '#ffffff' }}
      >
        {/* Barra de tipo */}
        <div className="px-5 py-3 flex items-center gap-2" style={{ backgroundColor: cfg.bg }}>
          <span className="text-sm">{cfg.icon}</span>
          <span className="text-xs font-bold uppercase tracking-wide" style={{ color: cfg.color }}>
            {cfg.label}
          </span>
          {avisosPendientes.length > 1 && (
            <span className="ml-auto text-xs font-medium" style={{ color: cfg.color }}>
              {indice + 1} / {avisosPendientes.length}
            </span>
          )}
        </div>

        {/* Contenido */}
        <div className="p-6">
          <h2
            id="aviso-titulo"
            className="text-lg font-bold mb-3 leading-snug"
            style={{ color: '#1b365d' }}
          >
            {aviso.titulo}
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
            {aviso.contenido}
          </p>
        </div>

        {/* Acción */}
        <div className="px-6 pb-6">
          <button
            onClick={handleEntendido}
            disabled={marcando}
            className="w-full py-3 rounded-xl text-sm font-bold text-white hover:opacity-90 transition-opacity disabled:opacity-50"
            style={{ backgroundColor: '#345fb9' }}
          >
            {marcando ? 'Marcando...' : 'Entendido'}
          </button>
        </div>
      </div>
    </div>
  )
}
