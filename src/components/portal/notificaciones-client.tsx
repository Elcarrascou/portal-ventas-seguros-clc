'use client'
// Vista completa de notificaciones con filtros por tipo y Realtime

import { useState } from 'react'
import { useNotificaciones } from '@/hooks/use-notificaciones'
import type { Notificacion, TipoNotificacion } from '@/types/seguros'

// ── Tiempo relativo (shared) ──────────────────────────────────────────────────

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
  return d.toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ── Configuración visual por tipo ─────────────────────────────────────────────

const TIPO_CFG: Record<TipoNotificacion, { label: string; bg: string; color: string; iconPath: string }> = {
  bienvenida: {
    label: 'Bienvenida', bg: '#e8edf4', color: '#345fb9',
    iconPath: 'M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z',
  },
  siniestro_actualizado: {
    label: 'Siniestro', bg: '#fef2f2', color: '#dc2626',
    iconPath: 'M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0',
  },
  reembolso_actualizado: {
    label: 'Reembolso', bg: '#f0f7e0', color: '#6b8f00',
    iconPath: 'M9 14.25l6-6m4.5-3.493V21.75l-3.75-1.5-3.75 1.5-3.75-1.5-3.75 1.5V4.757c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0c1.1.128 1.907 1.077 1.907 2.185z',
  },
  carga_actualizada: {
    label: 'Cargas', bg: '#e8edf4', color: '#345fb9',
    iconPath: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
  },
  prima_proxima: {
    label: 'Pagos', bg: '#fff7ed', color: '#c2410c',
    iconPath: 'M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z',
  },
  poliza_proxima_vencer: {
    label: 'Pólizas', bg: '#fffbeb', color: '#d97706',
    iconPath: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
  },
}

const TIPOS_FILTRO: Array<{ value: TipoNotificacion | 'todas'; label: string }> = [
  { value: 'todas',                 label: 'Todas' },
  { value: 'siniestro_actualizado', label: 'Siniestros' },
  { value: 'reembolso_actualizado', label: 'Reembolsos' },
  { value: 'carga_actualizada',     label: 'Cargas' },
  { value: 'prima_proxima',         label: 'Pagos' },
  { value: 'poliza_proxima_vencer', label: 'Pólizas' },
  { value: 'bienvenida',            label: 'Bienvenida' },
]

// ── Tarjeta de notificación ───────────────────────────────────────────────────

function TarjetaNotificacion({
  notif,
  onMarcar,
}: {
  notif: Notificacion
  onMarcar: (id: string) => void
}) {
  const cfg = TIPO_CFG[notif.tipo]
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border p-4 flex items-start gap-4 transition-all ${
        !notif.leida ? 'border-blue-100' : 'border-gray-100'
      }`}
      style={!notif.leida ? { backgroundColor: '#f8fbff' } : {}}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: cfg.bg }}
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"
          style={{ color: cfg.color }}>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d={cfg.iconPath} />
        </svg>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <p className={`text-sm font-semibold ${!notif.leida ? '' : 'text-gray-600'}`}
            style={!notif.leida ? { color: '#1b365d' } : {}}>
            {notif.titulo}
          </p>
          <span className="text-xs text-gray-400 flex-shrink-0">{tiempoRelativo(notif.created_at)}</span>
        </div>
        <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{notif.mensaje}</p>
        <div className="flex items-center gap-3 mt-2">
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ backgroundColor: cfg.bg, color: cfg.color }}
          >
            {cfg.label}
          </span>
          {!notif.leida && (
            <button
              type="button"
              onClick={() => onMarcar(notif.id)}
              className="text-xs font-medium hover:underline"
              style={{ color: '#345fb9' }}
            >
              Marcar como leída
            </button>
          )}
        </div>
      </div>

      {!notif.leida && (
        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1" style={{ backgroundColor: '#345fb9' }} />
      )}
    </div>
  )
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function NotificacionesClient({
  initialData,
}: {
  initialData: Notificacion[]
}) {
  const { notificaciones: liveNotifs, noLeidas, marcarLeida, marcarTodasLeidas, eliminarLeidas } =
    useNotificaciones()

  // Usar datos en vivo si ya se cargaron, si no usar SSR data
  const notificaciones = liveNotifs.length > 0 ? liveNotifs : initialData

  const [filtro, setFiltro] = useState<TipoNotificacion | 'todas'>('todas')

  const filtradas = filtro === 'todas'
    ? notificaciones
    : notificaciones.filter((n) => n.tipo === filtro)

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      {/* Cabecera */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>
            Notificaciones
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {noLeidas > 0 ? `${noLeidas} sin leer` : 'Todo al día'}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {noLeidas > 0 && (
            <button
              type="button"
              onClick={() => marcarTodasLeidas()}
              className="text-xs font-semibold px-3.5 py-2 rounded-xl border transition-colors hover:bg-blue-50"
              style={{ color: '#345fb9', borderColor: '#345fb9' }}
            >
              Marcar todas como leídas
            </button>
          )}
          <button
            type="button"
            onClick={() => eliminarLeidas()}
            className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
          >
            Eliminar leídas
          </button>
        </div>
      </div>

      {/* Filtros — tabs horizontales */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 mb-5 scrollbar-hide">
        {TIPOS_FILTRO.map(({ value, label }) => {
          const activo = filtro === value
          const count = value === 'todas'
            ? notificaciones.length
            : notificaciones.filter((n) => n.tipo === value).length
          if (count === 0 && value !== 'todas') return null
          return (
            <button
              key={value}
              type="button"
              onClick={() => setFiltro(value)}
              className={`flex-shrink-0 text-xs font-semibold px-3.5 py-2 rounded-xl transition-all ${
                activo
                  ? 'text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
              style={activo ? { backgroundColor: '#1b365d' } : {}}
            >
              {label}
              {count > 0 && (
                <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full ${
                  activo ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                }`}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Lista */}
      {filtradas.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#e8edf4' }}>
            <svg className="w-7 h-7" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
          </div>
          <p className="font-semibold" style={{ color: '#1b365d' }}>Sin notificaciones</p>
          <p className="text-sm text-gray-400 mt-1">No tienes notificaciones en esta categoría.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtradas.map((n) => (
            <TarjetaNotificacion key={n.id} notif={n} onMarcar={marcarLeida} />
          ))}
        </div>
      )}
    </div>
  )
}
