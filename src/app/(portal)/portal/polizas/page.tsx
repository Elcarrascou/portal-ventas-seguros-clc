// Listado de pólizas del asegurado — diseño Linear-inspired con expand inline
// URL: /portal/polizas

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getUFHoy } from '@/lib/uf-server'
import PolizasRows from '@/components/portal/polizas-rows'

export const metadata: Metadata = { title: 'Mis Pólizas — Seguros CLC' }

export default async function PolizasPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const valorUF = await getUFHoy()

  const { data, error } = await supabase
    .from('contratos')
    .select(`
      *,
      producto:productos(nombre, slug),
      plan:planes(nombre)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const contratosConDetalle = (data ?? []).map(c => ({
    ...c,
    cotizacion: {
      producto: {
        nombre: c.producto?.nombre ?? c.nombre_producto ?? 'Seguro CLC',
        slug:   c.producto?.slug   ?? '',
      },
      plan: {
        nombre:     c.plan?.nombre ?? c.nombre_plan ?? '—',
        coberturas: [] as string[],
      },
    },
  }))

  const lista = contratosConDetalle as Array<{
    id: string
    numero_poliza: string
    prima_mensual_uf: number
    fecha_inicio: string
    fecha_termino: string
    estado: string
    medio_pago: string
    cotizacion: {
      producto: { nombre: string; slug: string }
      plan: { nombre: string; coberturas: string[] }
    } | null
  }>

  return (
    <div className="p-5 lg:p-8 max-w-7xl">

      {/* Cabecera */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[20px] font-[600]" style={{ color: '#1b365d' }}>
            Mis Pólizas
          </h1>
          <p className="text-[12px] mt-0.5" style={{ color: '#8896a7' }}>
            {lista.length} {lista.length === 1 ? 'póliza registrada' : 'pólizas registradas'}
          </p>
        </div>
        <Link
          href="/portal/contratar"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium px-4 py-2 rounded-lg transition-colors"
          style={{ border: '1px solid #d1d5db', color: '#1b365d', backgroundColor: '#fff' }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Contratar
        </Link>
      </div>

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
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
          <p className="text-[13px] font-medium mb-1" style={{ color: '#1b365d' }}>Sin pólizas aún</p>
          <p className="text-[12px] mb-4" style={{ color: '#9aaabf' }}>
            Contrata tu primer seguro y protege lo que más importa.
          </p>
          <Link
            href="/seguros"
            className="inline-flex items-center text-[13px] font-semibold px-4 py-2 rounded-lg text-white hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#a6bf00' }}
          >
            Ver seguros disponibles
          </Link>
        </div>
      ) : (
        <PolizasRows lista={lista} valorUF={valorUF} />
      )}
    </div>
  )
}
