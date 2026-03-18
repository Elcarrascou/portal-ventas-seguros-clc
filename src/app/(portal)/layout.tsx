// Layout del portal privado del asegurado
// Verifica sesión; redirige a /login si no hay sesión
// Pasa nombre e iniciales al sidebar para evitar re-fetch en cada página

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PortalShell from '@/components/portal/portal-shell'

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('nombre, apellido')
    .eq('id', user.id)
    .maybeSingle()

  const nombre = perfil?.nombre
    ? `${perfil.nombre} ${perfil.apellido ?? ''}`.trim()
    : (user.email?.split('@')[0] ?? 'Asegurado')

  const initials = perfil?.nombre
    ? `${perfil.nombre[0]}${perfil.apellido?.[0] ?? ''}`.toUpperCase()
    : (user.email?.[0]?.toUpperCase() ?? 'A')

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f0f2f5' }}>
      <PortalShell initials={initials} nombre={nombre}>
        {children}
      </PortalShell>
    </div>
  )
}
