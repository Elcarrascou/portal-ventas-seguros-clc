// Gestión de coberturas de un plan específico
// URL: /admin/planes/[id]/coberturas

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import CoberturasClient from '@/components/admin/coberturas-client'

export const metadata: Metadata = { title: 'Coberturas del Plan — Admin CLC' }

type CoberturaPlan = {
  id: string
  tipo_prestacion: string
  porcentaje_cobertura: number | null
  tope_uf: number | null
  descripcion: string | null
}

interface Props {
  params: Promise<{ id: string }>
}

export default async function CoberturasPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: plan }, { data: coberturas }] = await Promise.all([
    supabase
      .from('planes')
      .select('id, nombre')
      .eq('id', id)
      .single(),
    supabase
      .from('coberturas_plan')
      .select('id, tipo_prestacion, porcentaje_cobertura, tope_uf, descripcion')
      .eq('plan_id', id)
      .order('tipo_prestacion'),
  ])

  if (!plan) notFound()

  const initialData = (coberturas ?? []) as CoberturaPlan[]

  return (
    <div className="max-w-4xl">
      {/* Encabezado */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin/planes"
          className="w-9 h-9 rounded-xl flex items-center justify-center border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>
            Coberturas del Plan
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">{plan.nombre}</p>
        </div>
      </div>

      <CoberturasClient planId={id} initialData={initialData} />
    </div>
  )
}
