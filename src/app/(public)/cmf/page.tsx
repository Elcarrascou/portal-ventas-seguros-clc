// Información CMF — Server Component estático
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Regulación CMF | Seguros CLC',
  description: 'Seguros CLC S.A. está regulada y fiscalizada por la Comisión para el Mercado Financiero (CMF) de Chile.',
}

export default function CmfPage() {
  return (
    <div className="min-h-[70vh] py-12 md:py-16" style={{ backgroundColor: '#f8fafc' }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        {/* Encabezado */}
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#a6bf00' }}>
            Regulación
          </p>
          <h1 className="text-3xl font-black mb-3" style={{ color: '#1b365d' }}>
            Regulación y Fiscalización
          </h1>
          <p className="text-sm" style={{ color: '#9aaabf' }}>
            Información sobre la supervisión de Seguros CLC S.A. ante la CMF.
          </p>
          <div className="mt-5 h-px" style={{ backgroundColor: '#e8edf4' }} />
        </div>

        {/* Contenido principal */}
        <div className="flex flex-col gap-8">

          {/* Badge de supervisión */}
          <div
            className="flex items-center gap-4 p-5 rounded-2xl"
            style={{ backgroundColor: '#fff', border: '1px solid #e8edf4', boxShadow: '0 2px 12px rgba(27,54,93,0.06)' }}
          >
            <div
              className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl"
              style={{ backgroundColor: 'rgba(166,191,0,0.10)' }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#a6bf00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                <polyline points="9 12 11 14 15 10"/>
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: '#9aaabf' }}>
                Entidad supervisora
              </p>
              <p className="font-bold" style={{ color: '#1b365d' }}>
                Comisión para el Mercado Financiero (CMF)
              </p>
            </div>
          </div>

          <article>
            <h2 className="text-base font-bold mb-2" style={{ color: '#1b365d' }}>
              Sobre Seguros CLC S.A.
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: '#4a5568' }}>
              Seguros CLC S.A. es una compañía de seguros constituida bajo las leyes de la República de Chile. Opera como filial de Clínica Las Condes y está debidamente inscrita y autorizada para operar en el mercado asegurador nacional.
            </p>
            <p className="text-sm leading-relaxed mt-3" style={{ color: '#4a5568' }}>
              Como compañía de seguros, Seguros CLC S.A. se encuentra regulada y fiscalizada por la <strong>Comisión para el Mercado Financiero (CMF)</strong>, organismo autónomo del Estado de Chile encargado de supervisar e inspeccionar las actividades y entidades que participan de los mercados de valores, seguros y bancos e instituciones financieras.
            </p>
          </article>

          <article>
            <h2 className="text-base font-bold mb-2" style={{ color: '#1b365d' }}>
              Consultas y reclamos ante la CMF
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: '#4a5568' }}>
              Puedes consultar la información de Seguros CLC S.A. en el registro de compañías de seguros de la CMF, verificar nuestra inscripción vigente y presentar reclamos a través de sus canales oficiales si lo estimas necesario.
            </p>
            <p className="text-sm leading-relaxed mt-3" style={{ color: '#4a5568' }}>
              También puedes comunicarte directamente con nosotros en <a href="mailto:contacto@segurosclc.cl" className="font-semibold hover:underline" style={{ color: '#345fb9' }}>contacto@segurosclc.cl</a> o al <a href="tel:+56226107000" className="font-semibold hover:underline" style={{ color: '#345fb9' }}>22 610 7000</a> para resolver cualquier inquietud.
            </p>
          </article>

          {/* Link externo a CMF */}
          <div
            className="p-5 rounded-2xl"
            style={{ backgroundColor: 'rgba(52,95,185,0.04)', border: '1px solid rgba(52,95,185,0.15)' }}
          >
            <p className="text-sm mb-3" style={{ color: '#4a5568' }}>
              Accede al sitio oficial de la Comisión para el Mercado Financiero para consultar el registro de compañías de seguros o presentar un reclamo formal:
            </p>
            <a
              href="https://www.cmfchile.cl"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-bold transition-colors hover:opacity-80"
              style={{ color: '#345fb9' }}
            >
              Ir al sitio de la CMF
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
                <polyline points="15 3 21 3 21 9"/>
                <line x1="10" y1="14" x2="21" y2="3"/>
              </svg>
            </a>
          </div>

          <article>
            <h2 className="text-base font-bold mb-2" style={{ color: '#1b365d' }}>
              Condiciones generales de las pólizas
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: '#4a5568' }}>
              Las condiciones generales de cada póliza son depositadas ante la CMF conforme a la normativa vigente. Puedes solicitar las condiciones generales de cualquier producto comunicándote con nosotros. Cada póliza contratada incluye un ejemplar de las condiciones generales aplicables.
            </p>
          </article>

        </div>

        {/* Footer de la página */}
        <div className="mt-12 pt-8 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" style={{ borderColor: '#e8edf4' }}>
          <p className="text-xs" style={{ color: '#9aaabf' }}>
            © {new Date().getFullYear()} Seguros CLC S.A. · Supervisado por la CMF
          </p>
          <div className="flex items-center gap-4 text-xs" style={{ color: '#345fb9' }}>
            <Link href="/terminos" className="hover:underline">Términos y Condiciones</Link>
            <Link href="/privacidad" className="hover:underline">Privacidad</Link>
            <Link href="/" className="hover:underline">Volver al inicio</Link>
          </div>
        </div>

      </div>
    </div>
  )
}
