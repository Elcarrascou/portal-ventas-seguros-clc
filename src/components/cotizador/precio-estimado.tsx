'use client'
// PrecioEstimado — banner sutil con precio mínimo del producto
// Se muestra en pasos 1-3 del cotizador mientras no se ha elegido plan
// Consulta el plan más económico activo del producto desde Supabase

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Producto } from '@/types/seguros'

interface PrecioEstimadoProps {
  producto: Producto
  visible: boolean
}

export default function PrecioEstimado({ producto, visible }: PrecioEstimadoProps) {
  const [precioMinimo, setPrecioMinimo] = useState<number | null>(null)

  useEffect(() => {
    if (!visible) return

    const supabase = createClient()
    supabase
      .from('planes')
      .select('precio_uf')
      .eq('producto_id', producto.id)
      .eq('activo', true)
      .order('precio_uf', { ascending: true })
      .limit(1)
      .single()
      .then(({ data }) => {
        if (data?.precio_uf) setPrecioMinimo(data.precio_uf)
      })
  }, [producto.id, visible])

  if (!visible || precioMinimo === null) return null

  return (
    <div
      className="mt-4 px-5 py-2.5 flex items-center justify-between"
      style={{
        backgroundColor: 'rgba(166,191,0,0.08)',
        borderTop: '1px solid rgba(166,191,0,0.20)',
        borderBottomLeftRadius: '1rem',
        borderBottomRightRadius: '1rem',
      }}
      aria-live="polite"
    >
      <span className="text-[13px]" style={{ color: '#5a6e8a' }}>
        Precio estimado desde
      </span>
      <span className="text-[13px] font-bold" style={{ color: '#a6bf00' }}>
        {precioMinimo.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} UF/mes
      </span>
    </div>
  )
}
