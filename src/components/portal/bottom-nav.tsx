'use client'
// Bottom Navigation Bar — solo visible en mobile (< md = 768px)
// 5 tabs: Home | Pólizas | Reembolsos | Siniestros | Más
// "Más" abre un sheet desde abajo con el resto de la navegación

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

// ── Íconos 24px ───────────────────────────────────────────────────────────────

const Ic = {
  Home: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  ),
  Doc: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  Receipt: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  ),
  Alert: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  ),
  More: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  ),
  SignOut: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  ),
  Users: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  Heart: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  ),
  Calendar: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  Plus: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  Bell: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  ),
  User: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  Pencil: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
    </svg>
  ),
}

// ── Items de la barra inferior (5 fijos) ──────────────────────────────────────
const TAB_ITEMS = [
  { href: '/portal',            label: 'Inicio',     Icon: Ic.Home,    exact: true },
  { href: '/portal/polizas',    label: 'Pólizas',    Icon: Ic.Doc              },
  { href: '/portal/reembolsos', label: 'Reembolsos', Icon: Ic.Receipt          },
  { href: '/portal/siniestros', label: 'Siniestros', Icon: Ic.Alert            },
] as const

// ── Items del sheet "Más" ──────────────────────────────────────────────────────
const MORE_ITEMS = [
  { href: '/portal/cargas',        label: 'Cargas',          Icon: Ic.Users    },
  { href: '/portal/beneficiarios', label: 'Beneficiarios',   Icon: Ic.Heart    },
  { href: '/portal/pagos',         label: 'Historial Pagos', Icon: Ic.Calendar },
  { href: '/portal/contratar',     label: 'Contratar más',   Icon: Ic.Plus     },
  { href: '/portal/endosos',       label: 'Endosos',         Icon: Ic.Pencil   },
  { href: '/portal/notificaciones',label: 'Notificaciones',  Icon: Ic.Bell     },
  { href: '/portal/perfil',        label: 'Mis Datos',       Icon: Ic.User     },
] as const

// ── Props ─────────────────────────────────────────────────────────────────────

interface BottomNavProps {
  nombre: string
}

// ── Componente ────────────────────────────────────────────────────────────────

export default function BottomNav({ nombre }: BottomNavProps) {
  const pathname = usePathname()
  const router   = useRouter()
  const [sheetOpen, setSheetOpen] = useState(false)

  const handleSignOut = useCallback(async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }, [router])

  function isActive(href: string, exact = false) {
    return exact ? pathname === href : pathname.startsWith(href)
  }

  const isMoreActive = MORE_ITEMS.some(item => pathname.startsWith(item.href))

  return (
    <>
      {/* ── Overlay del sheet ── */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSheetOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Sheet "Más" desde abajo ── */}
      <div
        className={`md:hidden fixed left-0 right-0 bottom-0 z-50 transition-transform duration-300 ease-out ${
          sheetOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{
          backgroundColor: '#fff',
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          boxShadow: '0 -4px 24px rgba(0,0,0,0.15)',
          maxHeight: '90vh',
          overflow: 'auto',
        }}
        aria-hidden={!sheetOpen}
      >
        {/* Handle visual */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-8 h-1 rounded-full" style={{ backgroundColor: '#e5e7eb' }} />
        </div>

        {/* Nombre de usuario */}
        <div className="px-5 py-3 border-b" style={{ borderColor: '#f0f2f5' }}>
          <p className="text-[13px]" style={{ color: '#8896a7' }}>Portal de</p>
          <p className="text-[15px] font-semibold" style={{ color: '#1b365d' }}>{nombre}</p>
        </div>

        {/* Items de navegación */}
        <nav className="px-3 py-3" aria-label="Más opciones de navegación">
          {MORE_ITEMS.map(({ href, label, Icon }) => {
            const active = pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSheetOpen(false)}
                className="flex items-center gap-3.5 px-3 py-3 rounded-xl transition-colors"
                style={{
                  backgroundColor: active ? 'rgba(52,95,185,0.08)' : 'transparent',
                  color: active ? '#1b365d' : '#4a5568',
                }}
                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = '#f9fafb' }}
                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
              >
                <span style={{ color: active ? '#a6bf00' : '#8896a7' }}>
                  <Icon />
                </span>
                <span className="text-[14px] font-medium">{label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Cerrar sesión */}
        <div className="px-3 pb-3 border-t" style={{ borderColor: '#f0f2f5' }}>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3.5 w-full px-3 py-3 rounded-xl transition-colors"
            style={{ color: '#6b7280' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#fff5f5')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <span style={{ color: '#ef4444' }}>
              <Ic.SignOut />
            </span>
            <span className="text-[14px] font-medium" style={{ color: '#ef4444' }}>Cerrar sesión</span>
          </button>
          {/* Safe area bottom */}
          <div style={{ height: 'env(safe-area-inset-bottom, 8px)' }} />
        </div>
      </div>

      {/* ── Barra de navegación inferior ── */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex items-center"
        style={{
          backgroundColor: '#0f1923',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          height: 'calc(60px + env(safe-area-inset-bottom, 0px))',
        }}
        aria-label="Navegación principal"
      >
        {/* Tabs de navegación */}
        {TAB_ITEMS.map((item) => {
          const exact = 'exact' in item ? item.exact : false
          const { href, label, Icon } = item
          const active = isActive(href, exact)
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-opacity"
              style={{ color: active ? '#a6bf00' : 'rgba(255,255,255,0.45)' }}
              aria-current={active ? 'page' : undefined}
            >
              <Icon />
              <span
                className="text-[10px] font-medium"
                style={{ color: active ? '#a6bf00' : 'rgba(255,255,255,0.45)' }}
              >
                {label}
              </span>
            </Link>
          )
        })}

        {/* Botón "Más" */}
        <button
          onClick={() => setSheetOpen(v => !v)}
          className="flex flex-col items-center justify-center flex-1 h-full gap-0.5"
          style={{ color: isMoreActive ? '#a6bf00' : 'rgba(255,255,255,0.45)' }}
          aria-expanded={sheetOpen}
          aria-label="Más opciones"
        >
          <Ic.More />
          <span
            className="text-[10px] font-medium"
            style={{ color: isMoreActive ? '#a6bf00' : 'rgba(255,255,255,0.45)' }}
          >
            Más
          </span>
        </button>
      </nav>
    </>
  )
}
