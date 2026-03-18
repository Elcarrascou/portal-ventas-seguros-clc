// Layout del panel de administración
// Verifica que el usuario tenga rol 'administrador'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminSidebar from '@/components/admin/admin-sidebar'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Verificar rol administrador
  const { data: ejecutivo } = await supabase
    .from('ejecutivos')
    .select('nombre, apellido, activo, rol:roles(nombre)')
    .eq('user_id', user.id)
    .eq('activo', true)
    .single()

  const rol = (ejecutivo?.rol as unknown as { nombre: string } | null)?.nombre
  if (!ejecutivo || rol !== 'administrador') redirect('/portal')

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />
      <div className="lg:ml-60 min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-3 border-b border-gray-200 bg-white sticky top-0 z-30">
          <p className="text-sm font-medium text-gray-500">
            Panel de Administración
          </p>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: '#1b365d' }}>
              {ejecutivo.nombre?.[0]?.toUpperCase() ?? 'A'}
            </div>
            <span className="text-sm font-medium hidden sm:block" style={{ color: '#1b365d' }}>
              {ejecutivo.nombre} {ejecutivo.apellido}
            </span>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
