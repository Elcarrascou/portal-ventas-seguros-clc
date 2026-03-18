// Página de detalle de producto — async Server Component
// Todos los datos provienen de Supabase. Nunca hardcodear nombres, precios ni coberturas.
import { cache } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { Producto, Plan, Categoria, SistemaSalud } from '@/types/seguros'
import PlanCard from '@/components/seguros/plan-card'
import WhatsappButton from '@/components/ui/whatsapp-button'

// ─────────────────────────────────────────────
// Tipos internos
// ─────────────────────────────────────────────
type ProductoConPlanes = Producto & { planes: Plan[] }

interface Props {
  params: Promise<{ slug: string }>
}

// ─────────────────────────────────────────────
// Configuración de UI — constantes permitidas (no son datos de DB)
// ─────────────────────────────────────────────
const CATEGORIA_CONFIG: Record<Categoria, { label: string; color: string; bg: string }> = {
  catastrofico: { label: 'Catastrófico', color: '#345fb9', bg: 'rgba(52,95,185,0.18)' },
  accidentes:   { label: 'Accidentes',   color: '#6b8f00', bg: 'rgba(166,191,0,0.18)' },
  especifico:   { label: 'Específico',   color: '#4a75b3', bg: 'rgba(74,117,179,0.18)' },
}

const SISTEMA_LABEL: Record<SistemaSalud, string> = {
  fonasa: 'FONASA',
  isapre: 'Isapre',
  ambos:  'FONASA & Isapre',
}

// ─────────────────────────────────────────────
// Fetch cacheado por request (server-cache-react)
// Compartido entre generateMetadata y el page component — evita doble round-trip
// ─────────────────────────────────────────────
const getProductoConPlanes = cache(async (slug: string): Promise<ProductoConPlanes | null> => {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('productos')
    .select('*, planes(*)')
    .eq('slug', slug)
    .eq('activo', true)
    .single()

  if (error || !data) return null
  return data as ProductoConPlanes
})

// ─────────────────────────────────────────────
// Metadata dinámica basada en datos de Supabase
// ─────────────────────────────────────────────
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await getProductoConPlanes(slug)

  if (!data) {
    return { title: 'Producto no encontrado' }
  }

  return {
    title: `${data.nombre} | Seguros CLC`,
    description:
      data.descripcion ??
      `Conoce el ${data.nombre} de Seguros CLC, filial de Clínica Las Condes.`,
    openGraph: {
      title: `${data.nombre} | Seguros CLC`,
      description: data.descripcion ?? undefined,
    },
  }
}

// ─────────────────────────────────────────────
// Página principal
// ─────────────────────────────────────────────
export default async function ProductoPage({ params }: Props) {
  const { slug } = await params
  const data = await getProductoConPlanes(slug)

  if (!data) return notFound()

  const producto = data as Producto
  const planes: Plan[] = (data.planes ?? [])
    .filter((p: Plan) => p.activo)
    .sort((a: Plan, b: Plan) => a.orden - b.orden)

  const categoriaConfig = CATEGORIA_CONFIG[producto.categoria]
  const sistemaLabel = SISTEMA_LABEL[producto.sistema_salud]
  const tieneHighlights =
    producto.cobertura_maxima_uf !== null && producto.deducible_uf !== null

  // Plan del medio marcado como destacado (si hay exactamente 2 o 3 planes)
  const planDestacadoIdx = planes.length === 3 ? 1 : planes.length === 2 ? 1 : -1

  return (
    <>
      {/* ══════════════════════════════════════
          A. HERO DEL PRODUCTO
          ══════════════════════════════════════ */}
      <section
        className="relative overflow-hidden py-16 md:py-20 lg:py-24"
        style={{
          background: 'linear-gradient(135deg, #1b365d 0%, #243f74 45%, #345fb9 100%)',
        }}
        aria-label={`Detalle de ${producto.nombre}`}
      >
        {/* Textura de fondo */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '36px 36px',
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav
            className="flex items-center gap-2 text-xs mb-8"
            style={{ color: 'rgba(255,255,255,0.50)' }}
            aria-label="Navegación de migas de pan"
          >
            <Link href="/" className="hover:text-white transition-colors">Inicio</Link>
            <span aria-hidden="true">/</span>
            <Link href="/#productos" className="hover:text-white transition-colors">Seguros</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">{producto.nombre}</span>
          </nav>

          <div className="max-w-2xl">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <span
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
                style={{ color: categoriaConfig.color, backgroundColor: categoriaConfig.bg }}
              >
                {categoriaConfig.label}
              </span>
              <span
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
                style={{
                  color: 'rgba(255,255,255,0.85)',
                  backgroundColor: 'rgba(255,255,255,0.10)',
                  border: '1px solid rgba(255,255,255,0.20)',
                }}
              >
                {sistemaLabel}
              </span>
            </div>

            {/* Nombre del producto */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-4">
              {producto.nombre}
            </h1>

            {/* Descripción */}
            {producto.descripcion && (
              <p
                className="text-base sm:text-lg leading-relaxed mb-6"
                style={{ color: 'rgba(255,255,255,0.75)' }}
              >
                {producto.descripcion}
              </p>
            )}

            {/* Cobertura máxima destacada */}
            {producto.cobertura_maxima_uf !== null && (
              <div className="flex items-center gap-3 mb-7">
                <div
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl"
                  style={{ backgroundColor: 'rgba(166,191,0,0.15)', border: '1px solid rgba(166,191,0,0.35)' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a6bf00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.55)' }}>
                      Cobertura máxima
                    </p>
                    <p className="text-lg font-black" style={{ color: '#a6bf00' }}>
                      {producto.cobertura_maxima_uf.toLocaleString('es-CL')} UF
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={`/cotizar/${producto.slug}`}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold text-white transition-all duration-200 hover:brightness-105 hover:shadow-[0_6px_24px_rgba(166,191,0,0.40)] active:scale-[0.97]"
                style={{ backgroundColor: '#a6bf00' }}
              >
                Cotizar ahora
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              {planes.length > 0 && (
                <a
                  href="#planes"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-full text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10 active:scale-[0.97]"
                  style={{ border: '1.5px solid rgba(255,255,255,0.40)' }}
                >
                  Ver planes
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          B. HIGHLIGHTS (solo si tiene ambos valores)
          ══════════════════════════════════════ */}
      {tieneHighlights && (
        <section
          className="py-8 border-b"
          style={{ backgroundColor: '#ffffff', borderColor: '#e8edf4' }}
          aria-label="Datos clave del seguro"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4" role="list">
              {/* Cobertura máxima */}
              <li
                className="flex items-center gap-4 p-5 rounded-2xl"
                style={{ backgroundColor: '#f8fafc', border: '1px solid #e8edf4' }}
              >
                <div
                  className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl"
                  style={{ backgroundColor: 'rgba(52,95,185,0.08)', color: '#345fb9' }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <polyline points="9 12 11 14 15 10" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-medium mb-0.5" style={{ color: '#9aaabf' }}>
                    Cobertura máxima
                  </p>
                  <p className="text-xl font-black" style={{ color: '#1b365d' }}>
                    {producto.cobertura_maxima_uf!.toLocaleString('es-CL')} UF
                  </p>
                </div>
              </li>

              {/* Deducible */}
              <li
                className="flex items-center gap-4 p-5 rounded-2xl"
                style={{ backgroundColor: '#f8fafc', border: '1px solid #e8edf4' }}
              >
                <div
                  className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl"
                  style={{ backgroundColor: 'rgba(52,95,185,0.08)', color: '#345fb9' }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="12" y1="1" x2="12" y2="23" />
                    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-medium mb-0.5" style={{ color: '#9aaabf' }}>
                    Deducible
                  </p>
                  <p className="text-xl font-black" style={{ color: '#1b365d' }}>
                    {producto.deducible_uf === 0
                      ? 'Sin deducible'
                      : `${producto.deducible_uf!.toLocaleString('es-CL')} UF`}
                  </p>
                </div>
              </li>

              {/* Prestador preferente — dato constante de marca, no de DB */}
              <li
                className="flex items-center gap-4 p-5 rounded-2xl"
                style={{ backgroundColor: '#f8fafc', border: '1px solid #e8edf4' }}
              >
                <div
                  className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl"
                  style={{ backgroundColor: 'rgba(166,191,0,0.10)', color: '#6b8f00' }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <line x1="9" y1="9" x2="9" y2="21" />
                    <path d="M9 9h6a3 3 0 010 6H9" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-medium mb-0.5" style={{ color: '#9aaabf' }}>
                    Prestador preferente
                  </p>
                  <p className="text-base font-bold leading-snug" style={{ color: '#1b365d' }}>
                    Clínica Las Condes
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════
          C. PLANES (solo si existen en Supabase)
          ══════════════════════════════════════ */}
      {planes.length > 0 && (
        <section
          id="planes"
          className="py-16 md:py-20 lg:py-24"
          style={{ backgroundColor: '#f8fafc' }}
          aria-labelledby="planes-titulo"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Encabezado */}
            <div className="text-center mb-10">
              <h2
                id="planes-titulo"
                className="text-2xl sm:text-3xl font-black mb-2"
                style={{ color: '#1b365d' }}
              >
                Elige tu plan
              </h2>
              <p className="text-sm" style={{ color: '#5a6e8a' }}>
                Selecciona la cobertura que mejor se adapta a tus necesidades
              </p>
              <div
                className="w-10 h-1 rounded-full mx-auto mt-4"
                style={{ backgroundColor: '#a6bf00' }}
                aria-hidden="true"
              />
            </div>

            {/* Grid de planes */}
            <ul
              className={`grid gap-6 ${
                planes.length === 1
                  ? 'grid-cols-1 max-w-sm mx-auto'
                  : planes.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
              role="list"
              aria-label="Planes disponibles"
            >
              {planes.map((plan, idx) => (
                <li key={plan.id}>
                  <PlanCard
                    plan={plan}
                    slug={producto.slug}
                    destacado={idx === planDestacadoIdx}
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════
          D. CTA FINAL — CONTACTO
          ══════════════════════════════════════ */}
      <section
        className="py-14 md:py-16 relative overflow-hidden"
        style={{ backgroundColor: '#1b365d' }}
        aria-label="Contacto y asesoría"
      >
        {/* Patrón decorativo */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Ícono */}
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-5"
            style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)' }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.63A2 2 0 012 .18h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.29-1.29a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
            </svg>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
            ¿Tienes dudas? Nuestros ejecutivos te ayudan
          </h2>
          <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.60)' }}>
            Llámanos o cotiza directamente en línea, sin costo ni compromiso.
          </p>

          {/* Teléfono */}
          <a
            href="tel:+56226107000"
            className="inline-flex items-center gap-2.5 text-lg font-bold mb-7 transition-colors duration-200 hover:opacity-80"
            style={{ color: '#a6bf00' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.63A2 2 0 012 .18h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.29-1.29a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
            </svg>
            22 610 7000
          </a>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href={`/cotizar/${producto.slug}`}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold text-white transition-all duration-200 hover:brightness-105 hover:shadow-[0_6px_24px_rgba(166,191,0,0.40)] active:scale-[0.97]"
              style={{ backgroundColor: '#a6bf00' }}
            >
              Cotiza online
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
            <WhatsappButton variante="inline" />
            <Link
              href="/#productos"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-full text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10 active:scale-[0.97]"
              style={{ border: '1.5px solid rgba(255,255,255,0.35)' }}
            >
              Ver otros seguros
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
