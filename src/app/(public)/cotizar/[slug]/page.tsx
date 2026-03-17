// Página del cotizador — async Server Component
// Obtiene producto y plan opcional desde Supabase, pasa como props al cliente
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import type { Producto, Plan } from '@/types/seguros'
import CotizadorFlow from '@/components/cotizador/cotizador-flow'

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ plan?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return {
    title: `Cotiza tu seguro`,
    description: `Cotiza tu seguro ${slug} en minutos con Seguros CLC.`,
  }
}

export default async function CotizarPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { plan: planId } = await searchParams

  const supabase = await createClient()

  // Obtener producto por slug — todos los datos desde Supabase
  const { data: productoData, error: errorProducto } = await supabase
    .from('productos')
    .select('*')
    .eq('slug', slug)
    .eq('activo', true)
    .single()

  if (errorProducto || !productoData) return notFound()

  const producto = productoData as Producto

  // Obtener plan preseleccionado si viene ?plan=[id] en la URL
  let planPreseleccionado: Plan | null = null
  if (planId) {
    const { data: planData } = await supabase
      .from('planes')
      .select('*')
      .eq('id', planId)
      .eq('producto_id', producto.id)
      .eq('activo', true)
      .single()
    planPreseleccionado = (planData as Plan | null) ?? null
  }

  return (
    <CotizadorFlow
      producto={producto}
      planPreseleccionado={planPreseleccionado}
    />
  )
}
