'use client'
// Wrapper del portal — gestiona sidebar (desktop/tablet) + bottom nav (mobile)
// Desktop (lg+): sidebar expandido 220px / colapsado 56px
// Tablet (md-lg): sidebar siempre colapsado 56px
// Mobile (< md): sin sidebar, bottom nav de 60px

import { useState, useEffect, useCallback } from 'react'
import PortalSidebarNew from '@/components/portal/sidebar'
import BottomNav from '@/components/portal/bottom-nav'

interface PortalShellProps {
  children: React.ReactNode
  initials: string
  nombre:   string
}

export default function PortalShell({ children, initials, nombre }: PortalShellProps) {
  const [collapsed,  setCollapsed]  = useState(true)   // empieza colapsado hasta leer localStorage
  const [mobileOpen, setMobileOpen] = useState(false)  // drawer del sidebar en tablet
  const [mounted,    setMounted]    = useState(false)
  const [windowW,    setWindowW]    = useState(1440)    // SSR default → desktop

  useEffect(() => {
    const w = window.innerWidth
    setWindowW(w)

    if (w >= 1024) {
      // Desktop: respetar preferencia del usuario
      const saved = localStorage.getItem('sidebar-collapsed')
      setCollapsed(saved === 'true')
    } else {
      // Tablet/Mobile: siempre colapsado
      setCollapsed(true)
    }
    setMounted(true)

    // Listener de resize para actualizar el margen
    const onResize = () => setWindowW(window.innerWidth)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const handleToggle = useCallback(() => {
    setCollapsed(prev => {
      const next = !prev
      if (windowW >= 1024) {
        localStorage.setItem('sidebar-collapsed', String(next))
      }
      return next
    })
  }, [windowW])

  // Calcular el margen izquierdo del contenido según viewport
  // Mobile (< 768): 0 — no hay sidebar visible
  // Tablet (768-1023): 56 — siempre colapsado
  // Desktop (1024+): 220 o 56 según collapsed
  const contentMargin = (() => {
    if (!mounted) return 220 // SSR → desktop por defecto
    if (windowW < 768)  return 0
    if (windowW < 1024) return 56
    return collapsed ? 56 : 220
  })()

  return (
    <>
      {/* Sidebar — visible en tablet+ (md+) */}
      <PortalSidebarNew
        initials={initials}
        nombre={nombre}
        collapsed={collapsed}
        onToggle={handleToggle}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Overlay translúcido para el drawer del sidebar en tablet */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] md:hidden lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Contenido principal */}
      <div
        className="flex flex-col min-h-screen"
        style={{
          marginLeft: contentMargin,
          transition: mounted ? 'margin-left 200ms ease' : 'none',
        }}
      >
        {/* Barra superior mobile — solo < md */}
        <header
          className="md:hidden flex items-center gap-3 px-4 h-12 flex-shrink-0 sticky top-0 z-30"
          style={{ backgroundColor: '#0f1923', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
        >
          {/* Logo + nombre de la app */}
          <svg width="18" height="21" viewBox="0 0 32 36" fill="none" aria-hidden="true" className="flex-shrink-0">
            <path d="M16 2L2 8v10c0 9 6.5 15.4 14 17 7.5-1.6 14-8 14-17V8L16 2z" fill="#345fb9" stroke="#4a75b3" strokeWidth="1.5"/>
            <path d="M16 7L6 11.5v7c0 5.8 4.2 10 10 11 5.8-1 10-5.2 10-11v-7L16 7z" fill="#0f1923"/>
            <path d="M10.5 18l3.5 3.5 7.5-7.5" stroke="#a6bf00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-white font-semibold text-[13px] flex-1">Seguros CLC</span>
        </header>

        {/* Contenido de la página */}
        {/* pb-[76px] en mobile para no quedar detrás del bottom nav de 60px */}
        <main className="flex-1 pb-[76px] md:pb-0" style={{ backgroundColor: '#f0f2f5', minHeight: '100vh' }}>
          {children}
        </main>
      </div>

      {/* Bottom Navigation — solo en mobile (< md) */}
      <BottomNav nombre={nombre} />
    </>
  )
}
