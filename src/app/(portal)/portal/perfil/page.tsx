// Página de perfil del asegurado
// URL: /portal/perfil

import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PerfilForm from '@/components/portal/perfil-form'

export const metadata: Metadata = { title: 'Mis Datos — Seguros CLC' }

export default async function PerfilPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('id, nombre, apellido, telefono, sistema_salud, rut')
    .eq('id', user.id)
    .single()

  // Si no existe el perfil aún, proveer objeto vacío
  const perfilData = perfil ?? {
    id: user.id,
    nombre: null,
    apellido: null,
    telefono: null,
    sistema_salud: null,
    rut: null,
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold" style={{ color: '#1b365d' }}>
          Mis Datos
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Mantén tu información actualizada para una mejor atención.
        </p>
      </div>

      {/* Avatar + info básica */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6 flex items-center gap-4">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0"
          style={{ backgroundColor: '#e8edf4', color: '#345fb9' }}
        >
          {(perfilData.nombre ?? user.email ?? 'A').charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-semibold" style={{ color: '#1b365d' }}>
            {perfilData.nombre && perfilData.apellido
              ? `${perfilData.nombre} ${perfilData.apellido}`
              : user.email?.split('@')[0] ?? 'Asegurado'}
          </p>
          <p className="text-sm text-gray-400">{user.email}</p>
          {perfilData.rut && (
            <p className="text-xs text-gray-400 mt-0.5">RUT: {perfilData.rut}</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-sm font-semibold mb-5" style={{ color: '#1b365d' }}>
          Editar información
        </h2>
        <PerfilForm
          perfil={perfilData}
          email={user.email ?? ''}
        />
      </div>
    </div>
  )
}
