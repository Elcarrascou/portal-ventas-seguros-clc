// Gestión de parámetros de productos
// URL: /admin/parametros

import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import ParametrosClient from '@/components/admin/parametros-client'

export const metadata: Metadata = { title: 'Parámetros — Admin CLC' }

export type ParametroRow = {
  id: string
  producto_id: string
  clave: string
  valor: string
  tipo_valor: string
  descripcion: string | null
  updated_at: string
  producto: { nombre: string } | null
}

export default async function ParametrosPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('parametros_producto')
    .select('id, producto_id, clave, valor, tipo_valor, descripcion, updated_at, producto:productos(nombre)')
    .order('producto_id')
    .order('clave')

  const initialData = (data ?? []) as unknown as ParametroRow[]

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Parámetros de Productos</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Configuración técnica por producto. Los valores se actualizan directamente en la tabla.
        </p>
      </div>

      <ParametrosClient initialData={initialData} />
    </div>
  )
}
