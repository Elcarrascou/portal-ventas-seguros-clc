// Gestión de productos
// URL: /admin/productos

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import ProductoToggle from '@/components/admin/producto-toggle'

export const metadata: Metadata = { title: 'Productos — Admin CLC' }

const CAT_BADGE: Record<string, { label: string; bg: string; color: string }> = {
  catastrofico: { label: 'Catastrófico', bg: '#e8edf4', color: '#345fb9' },
  accidentes:   { label: 'Accidentes',   bg: '#f0f7e0', color: '#6b8f00' },
  especifico:   { label: 'Específico',   bg: '#fff7ed', color: '#c2410c' },
}
const SS_LABEL: Record<string, string> = { fonasa: 'FONASA', isapre: 'Isapre', ambos: 'Ambos' }

export default async function ProductosPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('productos')
    .select('id, nombre, slug, categoria, sistema_salud, cobertura_maxima_uf, activo')
    .order('nombre')

  type ProdRow = {
    id: string; nombre: string; slug: string; categoria: string
    sistema_salud: string; cobertura_maxima_uf: number | null; activo: boolean
  }
  const lista = (data ?? []) as ProdRow[]

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Productos</h1>
          <p className="text-sm text-gray-500 mt-0.5">{lista.length} productos</p>
        </div>
        <Link href="/admin/productos/nuevo"
          className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-xl text-white hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#a6bf00' }}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo Producto
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: '#f8faff' }}>
                {['Nombre', 'Slug', 'Categoría', 'Sist. Salud', 'Cob. máx UF', 'Estado', 'Acciones'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {lista.map(p => {
                const cat = CAT_BADGE[p.categoria] ?? { label: p.categoria, bg: '#f3f4f6', color: '#6b7280' }
                return (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 font-medium" style={{ color: '#1b365d' }}>{p.nombre}</td>
                    <td className="px-4 py-3 text-xs text-gray-400 font-mono">{p.slug}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: cat.bg, color: cat.color }}>{cat.label}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{SS_LABEL[p.sistema_salud] ?? p.sistema_salud}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {p.cobertura_maxima_uf ? `${p.cobertura_maxima_uf.toLocaleString('es-CL')} UF` : '—'}
                    </td>
                    <td className="px-4 py-3"><ProductoToggle id={p.id} activo={p.activo} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Link href={`/admin/productos/${p.id}`} className="text-xs font-semibold hover:underline" style={{ color: '#345fb9' }}>Editar</Link>
                        <Link href={`/admin/planes?producto=${p.id}`} className="text-xs font-semibold hover:underline text-gray-400">Planes</Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
