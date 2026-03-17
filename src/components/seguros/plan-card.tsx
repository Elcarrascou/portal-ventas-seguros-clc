// PlanCard — Server Component reutilizable
// Recibe Plan y slug del producto como props, nunca define datos internamente
import Link from 'next/link'
import type { Plan } from '@/types/seguros'

interface PlanCardProps {
  plan: Plan
  /** Slug del producto padre, necesario para construir la URL del cotizador */
  slug: string
  /** Marca el plan como destacado visualmente (lo decide el padre por orden) */
  destacado?: boolean
}

export default function PlanCard({ plan, slug, destacado = false }: PlanCardProps) {
  const coberturas = Array.isArray(plan.coberturas) ? plan.coberturas : []

  return (
    <article
      className="relative flex flex-col rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-1"
      style={{
        border: destacado ? '2px solid #a6bf00' : '1px solid #e8edf4',
        boxShadow: destacado
          ? '0 8px 32px rgba(166,191,0,0.18)'
          : '0 2px 8px rgba(27,54,93,0.06)',
        backgroundColor: '#ffffff',
      }}
    >
      {/* Badge "Más popular" solo si está destacado */}
      {destacado && (
        <div
          className="absolute top-0 left-0 right-0 py-1.5 text-center text-xs font-bold uppercase tracking-wider text-white"
          style={{ backgroundColor: '#a6bf00' }}
          aria-label="Plan más popular"
        >
          Más popular
        </div>
      )}

      <div className={`flex flex-col flex-1 p-6 ${destacado ? 'pt-10' : ''}`}>

        {/* Nombre del plan */}
        <h3
          className="text-lg font-bold mb-1"
          style={{ color: '#1b365d' }}
        >
          {plan.nombre}
        </h3>

        {/* Descripción opcional */}
        {plan.descripcion && (
          <p className="text-xs mb-4" style={{ color: '#9aaabf' }}>
            {plan.descripcion}
          </p>
        )}

        {/* Precio mensual */}
        <div
          className="flex items-baseline gap-1.5 py-4 mb-5"
          style={{ borderBottom: '1px solid #e8edf4' }}
        >
          <span
            className="text-3xl font-black tracking-tight"
            style={{ color: '#a6bf00' }}
          >
            {plan.precio_uf.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
          </span>
          <span className="text-sm font-semibold" style={{ color: '#5a6e8a' }}>
            UF / mes
          </span>
        </div>

        {/* Lista de coberturas */}
        {coberturas.length > 0 && (
          <ul className="flex flex-col gap-2.5 mb-6 flex-1" aria-label="Coberturas incluidas">
            {coberturas.map((cobertura, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm"
                style={{ color: '#1b365d' }}
              >
                {/* Checkmark en verde lima */}
                <span
                  className="flex-shrink-0 flex items-center justify-center w-4 h-4 rounded-full mt-0.5"
                  style={{ backgroundColor: 'rgba(166,191,0,0.15)' }}
                  aria-hidden="true"
                >
                  <svg width="9" height="9" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <polyline
                      points="2,6 5,9 10,3"
                      stroke="#a6bf00"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                {cobertura}
              </li>
            ))}
          </ul>
        )}

        {/* CTA — Seleccionar plan */}
        <Link
          href={`/cotizar/${slug}?plan=${plan.id}`}
          className="flex items-center justify-center gap-2 w-full py-3 rounded-full text-sm font-bold transition-all duration-200 active:scale-[0.97]"
          style={
            destacado
              ? { backgroundColor: '#a6bf00', color: '#ffffff' }
              : {
                  border: '1.5px solid #a6bf00',
                  color: '#a6bf00',
                  backgroundColor: 'transparent',
                }
          }
        >
          Seleccionar plan
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </article>
  )
}
