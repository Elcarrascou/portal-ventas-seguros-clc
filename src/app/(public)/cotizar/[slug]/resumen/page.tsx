// Página de resumen de cotización — async Server Component
// Obtiene cotización desde Supabase con producto y plan relacionados
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { Producto, Plan, Cotizacion, Categoria, SistemaSalud } from '@/types/seguros'
import { VALOR_UF_HOY, FECHA_VALOR_UF, ufAPesos, formatPesos } from '@/constants/uf'

// ─────────────────────────────────────────────
// Tipos
// ─────────────────────────────────────────────
type CotizacionResumen = Cotizacion & {
  producto: Producto | null
  plan: Plan | null
}

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ cotizacion?: string }>
}

// ─────────────────────────────────────────────
// Configuración de UI — constantes permitidas
// ─────────────────────────────────────────────
const CATEGORIA_LABEL: Record<Categoria, string> = {
  catastrofico: 'Catastrófico',
  accidentes:   'Accidentes',
  especifico:   'Específico',
}

const SISTEMA_LABEL: Record<SistemaSalud, string> = {
  fonasa: 'FONASA',
  isapre: 'Isapre',
  ambos:  'FONASA & Isapre',
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Resumen de cotización | Seguros CLC',
    description: 'Revisa el detalle de tu cotización antes de contratar tu seguro con Seguros CLC.',
  }
}

export default async function ResumenPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { cotizacion: cotizacionId } = await searchParams

  if (!cotizacionId) return notFound()

  const supabase = await createClient()

  // Join con producto y plan — datos 100% desde Supabase
  const { data, error } = await supabase
    .from('cotizaciones')
    .select(`
      *,
      producto:productos(*),
      plan:planes(*)
    `)
    .eq('id', cotizacionId)
    .single()

  if (error || !data) return notFound()

  const cotizacion = data as CotizacionResumen
  const producto = cotizacion.producto
  const plan = cotizacion.plan

  const precioUF = plan?.precio_uf ?? cotizacion.precio_total_uf
  const precioPesos = precioUF ? ufAPesos(precioUF) : null

  return (
    <div className="min-h-[70vh] py-10 md:py-16" style={{ backgroundColor: '#f8fafc' }}>
      <div className="max-w-lg mx-auto px-4">

        {/* ── Encabezado de éxito ── */}
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ backgroundColor: 'rgba(166,191,0,0.12)' }}
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#a6bf00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="text-2xl font-black mb-1" style={{ color: '#1b365d' }}>
            ¡Tu cotización está lista!
          </h1>
          <p className="text-sm" style={{ color: '#9aaabf' }}>
            Revisa el resumen antes de contratar
          </p>
        </div>

        {/* ── Tarjeta de resumen ── */}
        <div
          className="rounded-2xl overflow-hidden mb-4"
          style={{ backgroundColor: '#fff', border: '1px solid #e8edf4', boxShadow: '0 4px 24px rgba(27,54,93,0.08)' }}
        >
          {/* Franja de header */}
          <div
            className="px-6 py-4"
            style={{ background: 'linear-gradient(135deg, #1b365d, #345fb9)' }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'rgba(255,255,255,0.60)' }}>
              Seguro cotizado
            </p>
            <h2 className="text-lg font-black text-white">
              {producto?.nombre ?? 'Seguro CLC'}
            </h2>
            {producto && (
              <div className="flex items-center gap-2 mt-1.5">
                <span
                  className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.85)' }}
                >
                  {CATEGORIA_LABEL[producto.categoria]}
                </span>
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: 'rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.70)' }}
                >
                  {SISTEMA_LABEL[cotizacion.sistema_salud ?? producto.sistema_salud]}
                </span>
              </div>
            )}
          </div>

          {/* Cuerpo del resumen */}
          <div className="p-6">

            {/* Plan seleccionado */}
            {plan && (
              <section className="mb-5" aria-labelledby="plan-titulo">
                <h3 id="plan-titulo" className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#9aaabf' }}>
                  Plan seleccionado
                </h3>
                <div
                  className="rounded-xl p-4"
                  style={{ backgroundColor: '#f8fafc', border: '1px solid #e8edf4' }}
                >
                  <p className="font-bold mb-1" style={{ color: '#1b365d' }}>{plan.nombre}</p>
                  {plan.descripcion && (
                    <p className="text-xs mb-3" style={{ color: '#9aaabf' }}>{plan.descripcion}</p>
                  )}
                  {/* Precio destacado */}
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-black" style={{ color: '#a6bf00' }}>
                      {precioUF?.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} UF
                    </span>
                    <span className="text-sm" style={{ color: '#9aaabf' }}>/ mes</span>
                  </div>
                  {precioPesos && (
                    <p className="text-xs mt-0.5" style={{ color: '#9aaabf' }}>
                      Aprox. {formatPesos(precioPesos)} al mes
                      <span className="ml-1" style={{ color: '#c4d4e8' }}>
                        · UF {VALOR_UF_HOY.toLocaleString('es-CL')} al {FECHA_VALOR_UF}
                      </span>
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Separador */}
            <div className="h-px mb-5" style={{ backgroundColor: '#e8edf4' }} aria-hidden="true" />

            {/* Datos del cotizante */}
            <section aria-labelledby="datos-titulo">
              <h3 id="datos-titulo" className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#9aaabf' }}>
                Tus datos
              </h3>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                {[
                  { label: 'Nombre',    valor: [cotizacion.nombre, cotizacion.apellido].filter(Boolean).join(' ') || '—' },
                  { label: 'RUT',       valor: cotizacion.rut || '—' },
                  { label: 'Email',     valor: cotizacion.email || '—' },
                  { label: 'Teléfono',  valor: cotizacion.telefono || '—' },
                  { label: 'Nacimiento',valor: cotizacion.fecha_nacimiento
                      ? new Date(cotizacion.fecha_nacimiento).toLocaleDateString('es-CL')
                      : '—'
                  },
                  { label: 'Cargas',    valor: cotizacion.tiene_cargas
                      ? `${(cotizacion.cargas as Array<unknown>)?.length ?? 0} integrante(s)`
                      : 'Sin cargas'
                  },
                ].map(({ label, valor }) => (
                  <div key={label}>
                    <dt className="text-xs" style={{ color: '#9aaabf' }}>{label}</dt>
                    <dd className="text-sm font-semibold mt-0.5 truncate" style={{ color: '#1b365d' }}>{valor}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>

        {/* ── Acciones ── */}
        <div className="flex flex-col gap-3">

          {/* 1. Botón WhatsApp — canal principal de conversión */}
          {(() => {
            const mensajeWsp = encodeURIComponent(
              `Hola Seguros CLC, acabo de cotizar el *${cotizacion.producto?.nombre}* ` +
              `y me interesa contratar.\n\n` +
              `*Mis datos:*\n` +
              `• Nombre: ${cotizacion.nombre} ${cotizacion.apellido}\n` +
              `• RUT: ${cotizacion.rut}\n` +
              `• Plan: ${cotizacion.plan?.nombre ?? 'Por definir'}\n` +
              `• Prima mensual: ${cotizacion.precio_total_uf} UF\n\n` +
              `Quedo atento/a a su contacto.`
            )
            const wspLink = `https://wa.me/56982846642?text=${mensajeWsp}`
            return (
              <a
                href={wspLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-1 w-full py-4 rounded-2xl text-sm font-bold text-white transition-all duration-150 hover:brightness-105 active:scale-[0.98]"
                style={{ backgroundColor: '#25D366' }}
              >
                <span className="flex items-center gap-2">
                  {/* Ícono WhatsApp */}
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Contratar por WhatsApp
                </span>
                <span className="text-[11px] font-normal" style={{ color: 'rgba(255,255,255,0.85)' }}>
                  Un ejecutivo te contactará en minutos
                </span>
              </a>
            )
          })()}

          {/* 2. Alternativa: contacto telefónico */}
          <p className="text-center text-sm" style={{ color: '#9aaabf' }}>
            ¿Prefieres que te llamemos?{' '}
            <Link href="/contacto" className="font-semibold hover:underline" style={{ color: '#345fb9' }}>
              Contáctanos aquí
            </Link>
          </p>

          {/* 3. Nota informativa */}
          <p className="text-center text-[11px] leading-relaxed px-2" style={{ color: '#c4d4e8' }}>
            Al hacer clic en WhatsApp se abrirá la aplicación con tu cotización precargada.
            Un ejecutivo de Seguros CLC te contactará para completar la contratación.
          </p>

          {/* 4. Volver a cotizar */}
          <Link
            href={`/cotizar/${slug}`}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-full text-sm font-semibold transition-all duration-150 active:scale-[0.97]"
            style={{ border: '1.5px solid #e8edf4', color: '#5a6e8a' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Volver a cotizar
          </Link>
        </div>

        {/* Folio de cotización */}
        <p className="text-center text-xs mt-5" style={{ color: '#c4d4e8' }}>
          Folio #{cotizacionId.slice(0, 8).toUpperCase()}
        </p>
      </div>
    </div>
  )
}
