// Layout del portal privado del asegurado
// Verifica sesión activa; redirige a /auth/login si no hay sesión

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PortalSidebar from '@/components/portal/portal-sidebar'

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f5f7fa' }}>
      <PortalSidebar />

      {/* Contenido principal — desplazado al costado del sidebar en desktop */}
      <main className="lg:ml-64 min-h-screen pb-20 lg:pb-0">
        {children}
      </main>
    </div>
  )
}
