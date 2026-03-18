// Layout del panel de ejecutivo de ventas
// Verifica que el usuario tenga rol ejecutivo, administrador o correccion

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import EjecutivoSidebar from '@/components/ejecutivo/ejecutivo-sidebar'

const ROL_LABEL: Record<string, string> = {
  administrador: 'Administrador',
  ejecutivo:     'Ejecutivo',
  correccion:    'Corrección',
}

export default async function EjecutivoLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Verificar rol de ejecutivo (cualquier rol válido)
  const { data: ejecutivo } = await supabase
    .from('ejecutivos')
    .select('nombre, apellido, activo, rol:roles(nombre)')
    .eq('user_id', user.id)
    .eq('activo', true)
    .single()

  const rol = (ejecutivo?.rol as unknown as { nombre: string } | null)?.nombre
  const rolesPermitidos = ['administrador', 'ejecutivo', 'correccion']
  if (!ejecutivo || !rol || !rolesPermitidos.includes(rol)) redirect('/portal')

  return (
    <div className="min-h-screen bg-gray-50">
      <EjecutivoSidebar />
      <div className="lg:ml-60 min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-3 border-b border-gray-200 bg-white sticky top-0 z-30">
          <p className="text-sm font-medium text-gray-500">Panel Ejecutivo</p>
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: '#345fb9' }}
            >
              {ejecutivo.nombre?.[0]?.toUpperCase() ?? 'E'}
            </div>
            <div className="hidden sm:block">
              <span className="text-sm font-medium" style={{ color: '#1b365d' }}>
                {ejecutivo.nombre} {ejecutivo.apellido}
              </span>
              <span
                className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: '#dce8f5', color: '#345fb9' }}
              >
                {ROL_LABEL[rol] ?? rol}
              </span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
