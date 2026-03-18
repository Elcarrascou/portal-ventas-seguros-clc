'use client'
// Campana de notificaciones con dropdown y Supabase Realtime

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useNotificaciones } from '@/hooks/use-notificaciones'
import type { Notificacion, TipoNotificacion } from '@/types/seguros'

// ── Tiempo relativo ───────────────────────────────────────────────────────────

function tiempoRelativo(dateStr: string): string {
  const d    = new Date(dateStr.replace(' ', 'T'))
  const diff = Date.now() - d.getTime()
  const min  = Math.floor(diff / 60000)
  if (min < 1)  return 'Ahora'
  if (min < 60) return `Hace ${min} min`
  const hrs = Math.floor(min / 60)
  if (hrs < 24) return `Hace ${hrs} ${hrs === 1 ? 'hora' : 'horas'}`
  const dias = Math.floor(hrs / 24)
  if (dias === 1) return 'Ayer'
  if (dias < 7)   return `Hace ${dias} días`
  return d.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })
}

// ── Ícono por tipo ────────────────────────────────────────────────────────────

function IconoTipo({ tipo }: { tipo: TipoNotificacion }) {
  const base = 'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0'

  const cfg: Record<TipoNotificacion, { bg: string; color: string; path: string }> = {
    bienvenida: {
      bg: '#e8edf4', color: '#345fb9',
      path: 'M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z',
    },
    siniestro_actualizado: {
      bg: '#fef2f2', color: '#dc2626',
      path: 'M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0',
    },
    reembolso_actualizado: {
      bg: '#f0f7e0', color: '#6b8f00',
      path: 'M9 14.25l6-6m4.5-3.493V21.75l-3.75-1.5-3.75 1.5-3.75-1.5-3.75 1.5V4.757c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0c1.1.128 1.907 1.077 1.907 2.185z',
    },
    carga_actualizada: {
      bg: '#e8edf4', color: '#345fb9',
      path: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
    },
    prima_proxima: {
      bg: '#fff7ed', color: '#c2410c',
      path: 'M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z',
    },
    poliza_proxima_vencer: {
      bg: '#fffbeb', color: '#d97706',
      path: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
    },
  }

  const c = cfg[tipo]
  return (
    <div className={base} style={{ backgroundColor: c.bg }}>
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"
        style={{ color: c.color }}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d={c.path} />
      </svg>
    </div>
  )
}

// ── Fila de notificación ──────────────────────────────────────────────────────

function FilaNotificacion({
  notif,
  onMarcarLeida,
}: {
  notif: Notificacion
  onMarcarLeida: (id: string) => void
}) {
  const router = useRouter()

  function handleClick() {
    if (!notif.leida) onMarcarLeida(notif.id)
    const url = notif.metadata?.url as string | undefined
    if (url) router.push(url)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
        !notif.leida ? 'bg-blue-50/60' : ''
      }`}
    >
      <IconoTipo tipo={notif.tipo} />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-xs font-semibold leading-tight ${!notif.leida ? '' : 'text-gray-600'}`}
            style={!notif.leida ? { color: '#1b365d' } : {}}>
            {notif.titulo}
          </p>
          {!notif.leida && (
            <span className="w-2 h-2 rounded-full flex-shrink-0 mt-0.5" style={{ backgroundColor: '#345fb9' }} />
          )}
        </div>
        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">
          {notif.mensaje}
        </p>
        <p className="text-[10px] text-gray-400 mt-1">{tiempoRelativo(notif.created_at)}</p>
      </div>
    </button>
  )
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function NotificacionesBell() {
  const { notificaciones, noLeidas, marcarLeida, marcarTodasLeidas } = useNotificaciones()
  const [abierto, setAbierto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Cerrar al hacer click fuera
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setAbierto(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const recientes = notificaciones.slice(0, 8)

  return (
    <div ref={ref} className="relative">
      {/* Botón campana */}
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-white/10 transition-colors"
        aria-label="Notificaciones"
      >
        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
            d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
        </svg>
        {noLeidas > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full text-white text-[10px] font-bold flex items-center justify-center px-1 leading-none"
            style={{ backgroundColor: '#dc2626' }}>
            {noLeidas > 9 ? '9+' : noLeidas}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {abierto && (
        <div className="absolute right-0 top-11 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold" style={{ color: '#1b365d' }}>Notificaciones</p>
              {noLeidas > 0 && (
                <span className="text-xs font-bold px-1.5 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: '#345fb9' }}>
                  {noLeidas}
                </span>
              )}
            </div>
            {noLeidas > 0 && (
              <button
                type="button"
                onClick={() => marcarTodasLeidas()}
                className="text-xs font-medium hover:underline"
                style={{ color: '#345fb9' }}
              >
                Marcar todas como leídas
              </button>
            )}
          </div>

          {/* Lista */}
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
            {recientes.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-sm text-gray-400">Sin notificaciones</p>
              </div>
            ) : (
              recientes.map((n) => (
                <FilaNotificacion
                  key={n.id}
                  notif={n}
                  onMarcarLeida={marcarLeida}
                />
              ))
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-gray-50 text-center">
            <Link
              href="/portal/notificaciones"
              onClick={() => setAbierto(false)}
              className="text-xs font-semibold hover:underline"
              style={{ color: '#345fb9' }}
            >
              Ver todas las notificaciones →
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
