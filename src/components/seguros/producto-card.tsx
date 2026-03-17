// ProductoCard — Server Component
// Recibe un Producto como prop, nunca define datos internamente
import Link from 'next/link'
import type { Producto, Categoria, SistemaSalud } from '@/types/seguros'

// Configuración de UI para badges de categoría — constante permitida (no son datos de DB)
const CATEGORIA_CONFIG: Record<Categoria, { label: string; color: string; bg: string }> = {
  catastrofico: { label: 'Catastrófico', color: '#345fb9', bg: 'rgba(52,95,185,0.10)' },
  accidentes:   { label: 'Accidentes',   color: '#6b8f00', bg: 'rgba(166,191,0,0.12)' },
  especifico:   { label: 'Específico',   color: '#4a75b3', bg: 'rgba(74,117,179,0.10)' },
}

// Etiquetas de sistema de salud para UI — constante de configuración
const SISTEMA_LABEL: Record<SistemaSalud, string> = {
  fonasa: 'FONASA',
  isapre: 'Isapre',
  ambos:  'FONASA & Isapre',
}

interface ProductoCardProps {
  producto: Producto
}

export default function ProductoCard({ producto }: ProductoCardProps) {
  const categoriaConfig = CATEGORIA_CONFIG[producto.categoria]
  const sistemaLabel = SISTEMA_LABEL[producto.sistema_salud]

  return (
    <article
      className="flex flex-col bg-white rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_32px_rgba(27,54,93,0.12)]"
      style={{ border: '1px solid #e8edf4', boxShadow: '0 2px 8px rgba(27,54,93,0.06)' }}
    >
      {/* Franja superior de color por categoría */}
      <div
        className="h-1.5 w-full"
        style={{ backgroundColor: categoriaConfig.color }}
        aria-hidden="true"
      />

      <div className="flex flex-col flex-1 p-6">
        {/* Badge de categoría */}
        <div className="flex items-center justify-between mb-4">
          <span
            className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: categoriaConfig.color, backgroundColor: categoriaConfig.bg }}
          >
            {categoriaConfig.label}
          </span>
          {/* Sistema de salud */}
          <span
            className="text-[11px] font-medium"
            style={{ color: '#9aaabf' }}
          >
            {sistemaLabel}
          </span>
        </div>

        {/* Nombre del producto */}
        <h3
          className="text-lg font-bold mb-2 leading-snug"
          style={{ color: '#1b365d' }}
        >
          {producto.nombre}
        </h3>

        {/* Descripción */}
        {producto.descripcion && (
          <p
            className="text-sm leading-relaxed mb-4 flex-1"
            style={{ color: '#5a6e8a' }}
          >
            {producto.descripcion}
          </p>
        )}

        {/* Cobertura máxima */}
        {producto.cobertura_maxima_uf !== null && (
          <div
            className="flex items-center gap-2 py-3 px-4 rounded-xl mb-5"
            style={{ backgroundColor: '#f5f7fa' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#345fb9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <div>
              <span className="text-xs" style={{ color: '#9aaabf' }}>Cobertura máxima</span>
              <p className="text-sm font-bold" style={{ color: '#1b365d' }}>
                {producto.cobertura_maxima_uf.toLocaleString('es-CL')} UF
              </p>
            </div>
          </div>
        )}

        {/* Acciones */}
        <div className="flex gap-2 mt-auto pt-2">
          <Link
            href={`/seguros/${producto.slug}`}
            className="flex-1 flex items-center justify-center px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-150 hover:bg-[#f5f7fa] active:scale-[0.97]"
            style={{ border: '1.5px solid #e8edf4', color: '#1b365d' }}
          >
            Conocer más
          </Link>
          <Link
            href={`/cotizar/${producto.slug}`}
            className="flex-1 flex items-center justify-center px-4 py-2.5 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-105 active:scale-[0.97]"
            style={{ backgroundColor: '#a6bf00' }}
          >
            Cotizar
          </Link>
        </div>
      </div>
    </article>
  )
}
