'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

// ── Íconos SVG inline ──────────────────────────────────────────────────────────

function IconDashboard({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
        d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
  )
}

function IconDocument({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
        d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  )
}

function IconAlert({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
        d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
    </svg>
  )
}

function IconPeople({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
        d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  )
}

function IconUser({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  )
}

function IconSignOut({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
        d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
    </svg>
  )
}

// ── Configuración de navegación ────────────────────────────────────────────────

const NAV_ITEMS = [
  { href: '/portal',           label: 'Mi Portal',    Icon: IconDashboard },
  { href: '/portal/polizas',   label: 'Mis Pólizas',  Icon: IconDocument  },
  { href: '/portal/siniestros',label: 'Siniestros',   Icon: IconAlert     },
  { href: '/portal/cargas',    label: 'Mis Cargas',   Icon: IconPeople    },
  { href: '/portal/perfil',    label: 'Mis Datos',    Icon: IconUser      },
] as const

// ── Componente ─────────────────────────────────────────────────────────────────

export default function PortalSidebar() {
  const pathname = usePathname()
  const router   = useRouter()

  // Determina si un ítem es el activo
  function isActive(href: string) {
    if (href === '/portal') return pathname === '/portal'
    return pathname.startsWith(href)
  }

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  // ── Logo ─────────────────────────────────────────────────────────────────────
  const Logo = (
    <div className="flex items-center gap-2.5">
      {/* Escudo SVG */}
      <svg width="32" height="36" viewBox="0 0 32 36" fill="none" aria-hidden="true">
        <path d="M16 2L2 8v10c0 9 6.5 15.4 14 17 7.5-1.6 14-8 14-17V8L16 2z" fill="#345fb9" stroke="#4a75b3" strokeWidth="1.5"/>
        <path d="M16 7L6 11.5v7c0 5.8 4.2 10 10 11 5.8-1 10-5.2 10-11v-7L16 7z" fill="#1b365d"/>
        <path d="M10.5 18l3.5 3.5 7.5-7.5" stroke="#a6bf00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <div>
        <div className="text-white font-bold text-sm leading-tight">Seguros CLC</div>
        <div className="text-blue-300 text-xs leading-tight">Portal Asegurado</div>
      </div>
    </div>
  )

  // ── Sidebar desktop ──────────────────────────────────────────────────────────
  const DesktopSidebar = (
    <aside
      className="hidden lg:flex flex-col fixed top-0 left-0 h-screen w-64 z-40"
      style={{ backgroundColor: '#1b365d' }}
    >
      {/* Logo */}
      <div className="px-5 py-6 border-b border-white/10">
        {Logo}
      </div>

      {/* Navegación */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
                ${active
                  ? 'text-white border-l-2 border-clc-lima pl-[10px]'
                  : 'text-blue-200 hover:text-white hover:bg-white/10'
                }
              `}
              style={active ? { backgroundColor: '#345fb9' } : {}}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Cerrar sesión */}
      <div className="px-3 py-4 border-t border-white/10">
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-blue-200 hover:text-white hover:bg-white/10 transition-all duration-150"
        >
          <IconSignOut className="w-5 h-5 flex-shrink-0" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  )

  // ── Barra inferior mobile ────────────────────────────────────────────────────
  const MobileBottomNav = (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around px-2 pb-safe"
      style={{ backgroundColor: '#1b365d', height: '64px' }}
    >
      {NAV_ITEMS.map(({ href, label, Icon }) => {
        const active = isActive(href)
        return (
          <Link
            key={href}
            href={href}
            className="flex flex-col items-center gap-0.5 min-w-0 flex-1 py-2 px-1 rounded-lg transition-colors"
            style={active ? { color: '#a6bf00' } : { color: '#93afd4' }}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium truncate">{label.split(' ').pop()}</span>
          </Link>
        )
      })}
    </nav>
  )

  return (
    <>
      {DesktopSidebar}
      {MobileBottomNav}
    </>
  )
}
