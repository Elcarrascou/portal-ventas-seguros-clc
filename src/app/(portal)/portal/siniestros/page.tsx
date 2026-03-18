// Listado de siniestros del asegurado — diseño Linear-inspired con tabs
// URL: /portal/siniestros

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SiniestrosList from '@/components/portal/siniestros-list'

export const metadata: Metadata = { title: 'Siniestros — Seguros CLC' }

export default async function SiniestrosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data, error } = await supabase
    .from('siniestros')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const siniestros = data ?? []

  const siniestrosConDetalle = await Promise.all(
    siniestros.map(async (s) => {
      const { data: contrato } = await supabase
        .from('contratos')
        .select('numero_poliza')
        .eq('id', s.contrato_id)
        .maybeSingle()
      return { ...s, contrato }
    })
  )

  const lista = siniestrosConDetalle as Array<{
    id: string
    descripcion: string
    fecha_evento: string
    valor_prestacion_uf: number | null
    monto_aprobado: number | null
    estado: string
    observaciones: string | null
    created_at: string
    contrato: { numero_poliza: string } | null
  }>

  return (
    <div className="p-5 lg:p-8 max-w-7xl">

      {/* Cabecera */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[20px] font-[600]" style={{ color: '#1b365d' }}>
            Siniestros
          </h1>
          <p className="text-[12px] mt-0.5" style={{ color: '#8896a7' }}>
            {lista.length} {lista.length === 1 ? 'denuncia registrada' : 'denuncias registradas'}
          </p>
        </div>
        <Link
          href="/portal/siniestros/nuevo"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold px-4 py-2 rounded-lg text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#a6bf00' }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Nuevo
        </Link>
      </div>

      {/* Lista con tabs */}
      {lista.length === 0 ? (
        <div
          className="rounded-lg px-5 py-12 text-center"
          style={{ border: '1px solid #e5e7eb', backgroundColor: '#fff' }}
        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-3"
            style={{ backgroundColor: '#e8edf4' }}
          >
            <svg className="w-5 h-5" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
          </div>
          <p className="text-[13px] font-medium mb-1" style={{ color: '#1b365d' }}>Sin siniestros registrados</p>
          <p className="text-[12px] mb-4" style={{ color: '#9aaabf' }}>
            Si tuviste una prestación en Clínica Las Condes, puedes denunciarla aquí.
          </p>
          <Link
            href="/portal/siniestros/nuevo"
            className="inline-flex items-center text-[13px] font-semibold px-4 py-2 rounded-lg text-white hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#a6bf00' }}
          >
            Denunciar mi primer siniestro
          </Link>
        </div>
      ) : (
        <SiniestrosList lista={lista} />
      )}
    </div>
  )
}
