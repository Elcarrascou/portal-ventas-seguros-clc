'use client'
// Sidebar colapsable del portal — inspirado en Linear App
// Expandido: 220px | Colapsado: 56px | Mobile: drawer overlay

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

// ── Íconos 16px ───────────────────────────────────────────────────────────────

const Ic = {
  Grid: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1.2"/><rect x="9" y="1.5" width="5.5" height="5.5" rx="1.2"/>
      <rect x="1.5" y="9" width="5.5" height="5.5" rx="1.2"/><rect x="9" y="9" width="5.5" height="5.5" rx="1.2"/>
    </svg>
  ),
  Doc: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <path d="M4 1.5h5.5L13 5v9.5a.5.5 0 01-.5.5h-8.5a.5.5 0 01-.5-.5v-13a.5.5 0 01.5-.5z"/>
      <path d="M9.5 1.5V5H13M5.5 8.5h5m-5 2.5h3"/>
    </svg>
  ),
  Receipt: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <path d="M2.5 1.5v13l2-1.5 2 1.5 2-1.5 2 1.5 2-1.5v-13l-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5z"/>
      <path d="M5.5 6.5l1.5 1.5 3-3M5.5 10h5"/>
    </svg>
  ),
  Alert: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <path d="M8 2.5L1.5 13.5h13L8 2.5z"/><path d="M8 7v3m0 2h.01"/>
    </svg>
  ),
  Users: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <circle cx="6" cy="5" r="2.5"/><path d="M1.5 14c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4"/>
      <circle cx="11.5" cy="5.5" r="2"/><path d="M14.5 13.5c0-2-1.5-3-3-3"/>
    </svg>
  ),
  Pencil: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <path d="M11 2.5l2.5 2.5-8 8H3v-2.5l8-8z"/>
    </svg>
  ),
  Heart: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <path d="M13.5 5.5c0-1.7-1.3-3-3-3-1 0-1.9.6-2.5 1.5-.6-.9-1.5-1.5-2.5-1.5-1.7 0-3 1.3-3 3 0 4.5 5.5 8 5.5 8s5.5-3.5 5.5-8z"/>
    </svg>
  ),
  Calendar: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <rect x="1.5" y="2.5" width="13" height="12" rx="1.5"/>
      <path d="M1.5 7h13M5 1.5v2m6-2v2"/>
    </svg>
  ),
  Plus: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <circle cx="8" cy="8" r="6.5"/><path d="M8 5v6m-3-3h6"/>
    </svg>
  ),
  User: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <circle cx="8" cy="5.5" r="3"/><path d="M2 14c0-3.3 2.7-5 6-5s6 1.7 6 5"/>
    </svg>
  ),
  Bell: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <path d="M8 2a4.5 4.5 0 00-4.5 4.5v2L2 10.5h12l-1.5-2v-2A4.5 4.5 0 008 2z"/>
      <path d="M6.5 12.5a1.5 1.5 0 003 0"/>
    </svg>
  ),
  SignOut: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.6}>
      <path d="M6.5 2.5H3a.5.5 0 00-.5.5v10a.5.5 0 00.5.5h3.5M10.5 5l3 3-3 3M13.5 8h-7"/>
    </svg>
  ),
  ChevronLeft: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.8}>
      <path d="M10 12L6 8l4-4"/>
    </svg>
  ),
  ChevronRight: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.8}>
      <path d="M6 4l4 4-4 4"/>
    </svg>
  ),
  Menu: (p: { className?: string }) => (
    <svg className={p.className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16"/>
    </svg>
  ),
}

// ── Grupos de navegación ──────────────────────────────────────────────────────

const NAV_GROUPS = [
  {
    label: 'GENERAL',
    items: [
      { href: '/portal',          label: 'Mi Portal',        Icon: Ic.Grid,     exact: true },
      { href: '/portal/polizas',  label: 'Mis Pólizas',      Icon: Ic.Doc              },
    ],
  },
  {
    label: 'GESTIONES',
    items: [
      { href: '/portal/reembolsos',   label: 'Reembolsos',   Icon: Ic.Receipt   },
      { href: '/portal/siniestros',   label: 'Siniestros',   Icon: Ic.Alert     },
      { href: '/portal/cargas',       label: 'Cargas',       Icon: Ic.Users     },
      { href: '/portal/endosos',      label: 'Endosos',      Icon: Ic.Pencil    },
      { href: '/portal/beneficiarios',label: 'Beneficiarios',Icon: Ic.Heart     },
    ],
  },
  {
    label: 'PAGOS',
    items: [
      { href: '/portal/pagos',     label: 'Historial Pagos', Icon: Ic.Calendar  },
      { href: '/portal/contratar', label: 'Contratar más',   Icon: Ic.Plus      },
    ],
  },
  {
    label: 'CUENTA',
    items: [
      { href: '/portal/perfil',          label: 'Mis Datos',      Icon: Ic.User  },
      { href: '/portal/notificaciones',  label: 'Notificaciones', Icon: Ic.Bell  },
    ],
  },
] as const

// ── Props ─────────────────────────────────────────────────────────────────────

interface SidebarProps {
  initials: string
  nombre:   string
  collapsed:       boolean
  onToggle:        () => void
  mobileOpen:      boolean
  onMobileClose:   () => void
}

// ── Sidebar item ──────────────────────────────────────────────────────────────

function NavItem({
  href,
  label,
  Icon,
  exact = false,
  collapsed,
  pathname,
  onClose,
}: {
  href: string
  label: string
  Icon: (p: { className?: string }) => React.ReactElement
  exact?: boolean
  collapsed: boolean
  pathname: string
  onClose: () => void
}) {
  const active = exact ? pathname === href : pathname.startsWith(href)

  return (
    <Link
      href={href}
      onClick={onClose}
      className="relative group flex items-center rounded-[6px] transition-colors duration-100"
      style={{
        height: 32,
        paddingLeft:  collapsed ? 0 : 12,
        paddingRight: collapsed ? 0 : 12,
        justifyContent: collapsed ? 'center' : 'flex-start',
        gap: collapsed ? 0 : 8,
        backgroundColor: active ? 'rgba(52,95,185,0.15)' : 'transparent',
        color: active ? '#ffffff' : 'rgba(255,255,255,0.55)',
      }}
      onMouseEnter={e => {
        if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.04)'
      }}
      onMouseLeave={e => {
        if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'
      }}
    >
      <Icon
        className="flex-shrink-0 w-4 h-4 transition-colors duration-100"
        // @ts-ignore style on svg
        style={{ color: active ? '#a6bf00' : 'inherit' }}
      />

      {!collapsed && (
        <span className="truncate text-[13px] font-[450] leading-none select-none">{label}</span>
      )}

      {/* Tooltip cuando está colapsado */}
      {collapsed && (
        <span
          className="pointer-events-none absolute left-[calc(100%+8px)] top-1/2 -translate-y-1/2 z-50
                     px-2 py-1 rounded-md text-[12px] text-white whitespace-nowrap
                     opacity-0 group-hover:opacity-100 transition-opacity duration-150"
          style={{ backgroundColor: '#1b365d', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
          role="tooltip"
        >
          {label}
        </span>
      )}
    </Link>
  )
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function PortalSidebarNew({
  initials, nombre, collapsed, onToggle, mobileOpen, onMobileClose,
}: SidebarProps) {
  const pathname = usePathname()
  const router   = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  const sidebarContent = (isMobile = false) => (
    <div
      className="flex flex-col h-full"
      style={{
        width: isMobile ? 220 : (collapsed ? 56 : 220),
        backgroundColor: '#0f1923',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        transition: 'width 200ms ease',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center flex-shrink-0"
        style={{
          height: 52,
          padding: collapsed && !isMobile ? '0 12px' : '0 14px',
          justifyContent: collapsed && !isMobile ? 'center' : 'space-between',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Logo + nombre */}
        <div className="flex items-center gap-2.5 min-w-0">
          {(!collapsed || isMobile) && (
            <img
              src="/logo.png"
              alt="Seguros CLC"
              style={{
                height: '28px',
                width: 'auto',
                objectFit: 'contain',
                filter: 'brightness(0) invert(1)',
              }}
            />
          )}
          {collapsed && !isMobile && (
            <img
              src="/logo.png"
              alt="Seguros CLC"
              style={{
                height: '22px',
                width: 'auto',
                objectFit: 'contain',
                filter: 'brightness(0) invert(1)',
              }}
            />
          )}
        </div>

        {/* Toggle button — solo desktop */}
        {!isMobile && (
          <button
            onClick={onToggle}
            className="flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center transition-colors"
            style={{ color: 'rgba(255,255,255,0.3)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}
            aria-label={collapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
          >
            {collapsed ? <Ic.ChevronRight className="w-3.5 h-3.5" /> : <Ic.ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        )}

        {/* Cerrar drawer mobile */}
        {isMobile && (
          <button
            onClick={onMobileClose}
            className="w-7 h-7 flex items-center justify-center rounded-md"
            style={{ color: 'rgba(255,255,255,0.5)' }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.8}>
              <path d="M3 3l10 10M13 3L3 13"/>
            </svg>
          </button>
        )}
      </div>

      {/* Avatar de usuario */}
      {(!collapsed || isMobile) && (
        <div
          className="flex items-center gap-2.5 flex-shrink-0"
          style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-[11px] font-bold text-white"
            style={{ backgroundColor: '#a6bf00' }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-white truncate leading-tight">{nombre}</p>
            <p className="text-[11px] leading-tight" style={{ color: 'rgba(255,255,255,0.35)' }}>Portal Asegurado</p>
          </div>
        </div>
      )}
      {/* Avatar colapsado */}
      {collapsed && !isMobile && (
        <div
          className="flex items-center justify-center flex-shrink-0"
          style={{ padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
            style={{ backgroundColor: '#a6bf00' }}
          >
            {initials}
          </div>
        </div>
      )}

      {/* Navegación */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden" style={{ padding: '8px 6px' }}>
        {NAV_GROUPS.map((group) => (
          <div key={group.label} style={{ marginBottom: 16 }}>
            {/* Label de grupo */}
            {(!collapsed || isMobile) && (
              <p
                className="uppercase select-none"
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: 'rgba(255,255,255,0.35)',
                  letterSpacing: '0.1em',
                  marginTop: 20,
                  marginBottom: 6,
                  paddingLeft: 12,
                }}
              >
                {group.label}
              </p>
            )}
            {collapsed && !isMobile && <div style={{ height: 4 }} />}

            {/* Items */}
            {group.items.map((item) => (
              <NavItem
                key={item.href}
                {...item}
                exact={'exact' in item ? (item as { exact: boolean }).exact : false}
                collapsed={collapsed && !isMobile}
                pathname={pathname}
                onClose={onMobileClose}
              />
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div
        className="flex-shrink-0"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '8px 6px' }}
      >
        <button
          onClick={handleSignOut}
          className="relative group flex items-center w-full rounded-[6px] transition-colors duration-100"
          style={{
            height: 32,
            paddingLeft:  collapsed && !isMobile ? 0 : 12,
            paddingRight: collapsed && !isMobile ? 0 : 12,
            justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
            gap: 8,
            color: 'rgba(255,255,255,0.4)',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'rgba(255,255,255,0.04)'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.7)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.4)' }}
        >
          <Ic.SignOut className="w-4 h-4 flex-shrink-0" />
          {(!collapsed || isMobile) && (
            <span className="text-[13px] font-[450]">Cerrar sesión</span>
          )}
          {collapsed && !isMobile && (
            <span
              className="pointer-events-none absolute left-[calc(100%+8px)] top-1/2 -translate-y-1/2 z-50
                         px-2 py-1 rounded-md text-[12px] text-white whitespace-nowrap
                         opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ backgroundColor: '#1b365d' }}
            >
              Cerrar sesión
            </span>
          )}
        </button>

        {(!collapsed || isMobile) && (
          <p
            className="text-center text-[10px] select-none mt-2"
            style={{ color: 'rgba(255,255,255,0.18)' }}
          >
            Seguros CLC v1.0
          </p>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* ── Desktop/Tablet sidebar (fixed) — visible md+ ── */}
      <div className="hidden md:block fixed top-0 left-0 h-screen z-40" style={{ transition: 'width 200ms ease', width: collapsed ? 56 : 220 }}>
        {sidebarContent(false)}
      </div>
    </>
  )
}
