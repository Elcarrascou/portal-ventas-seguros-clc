// Listado de reembolsos del asegurado — diseño Linear-inspired con tabs
// URL: /portal/reembolsos

import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ReembolsosList from '@/components/portal/reembolsos-list'

export const metadata: Metadata = { title: 'Reembolsos — Seguros CLC' }

export default async function ReembolsosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: reembolsosRaw } = await supabase
    .from('reembolsos')
    .select(`
      id,
      tipo_atencion,
      beneficiario_nombre,
      fecha_atencion,
      monto_solicitado_reembolso,
      monto_aprobado,
      estado,
      created_at,
      contrato:contratos(numero_poliza)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  type RawItem = {
    id: string
    tipo_atencion: string
    beneficiario_nombre: string
    fecha_atencion: string
    monto_solicitado_reembolso: number
    monto_aprobado: number | null
    estado: string
    created_at: string
    contrato: { numero_poliza: string } | { numero_poliza: string }[] | null
  }

  const lista = ((reembolsosRaw ?? []) as RawItem[]).map((r) => ({
    ...r,
    contrato: Array.isArray(r.contrato) ? (r.contrato[0] ?? null) : r.contrato,
  }))

  return (
    <div className="p-5 lg:p-8 max-w-7xl">

      {/* Cabecera */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[20px] font-[600]" style={{ color: '#1b365d' }}>
            Reembolsos
          </h1>
          <p className="text-[12px] mt-0.5" style={{ color: '#8896a7' }}>
            {lista.length} {lista.length === 1 ? 'solicitud' : 'solicitudes'}
          </p>
        </div>
        <Link
          href="/portal/reembolsos/nuevo"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold px-4 py-2 rounded-lg text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#a6bf00' }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Solicitar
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
                d="M9 14.25l6-6m4.5-3.493V21.75l-3.75-1.5-3.75 1.5-3.75-1.5-3.75 1.5V4.757c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0c1.1.128 1.907 1.077 1.907 2.185z" />
            </svg>
          </div>
          <p className="text-[13px] font-medium mb-1" style={{ color: '#1b365d' }}>Sin reembolsos aún</p>
          <p className="text-[12px] mb-4" style={{ color: '#9aaabf' }}>
            Solicita el reembolso de tus prestaciones médicas en Clínica Las Condes.
          </p>
          <Link
            href="/portal/reembolsos/nuevo"
            className="inline-flex items-center text-[13px] font-semibold px-4 py-2 rounded-lg text-white hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#a6bf00' }}
          >
            Solicitar primer reembolso
          </Link>
        </div>
      ) : (
        <ReembolsosList lista={lista} />
      )}
    </div>
  )
}
