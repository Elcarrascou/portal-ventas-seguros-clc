// Página Nosotros
// URL: /nosotros

import type { Metadata } from 'next'
import Link from 'next/link'
import BackToTop from '@/components/ui/back-to-top'

export const metadata: Metadata = {
  title: 'Nosotros | Seguros CLC',
  description: 'Conoce a Seguros CLC, filial de Clínica Las Condes. Más de 25 años protegiendo familias chilenas.',
}

const NUMEROS = [
  { valor: '170.000+', desc: 'Asegurados activos' },
  { valor: '31%',      desc: 'Participación mercado individual' },
  { valor: 'Calificación A', desc: 'Feller Rate' },
  { valor: '+25 años', desc: 'Protegiendo familias chilenas' },
] as const

export default function NosotrosPage() {
  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────────────────── */}
      <section
        className="relative pt-28 pb-20 md:pt-36 md:pb-24 overflow-hidden"
        style={{ backgroundColor: '#1b365d' }}
      >
        {/* Decoración de fondo */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'radial-gradient(circle at 70% 50%, #a6bf00 0%, transparent 50%), radial-gradient(circle at 20% 80%, #345fb9 0%, transparent 40%)',
          }}
          aria-hidden="true"
        />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#a6bf00' }}>
            Seguros CLC S.A.
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-4 leading-tight">
            Somos Seguros CLC
          </h1>
          <p className="text-xl md:text-2xl font-light mb-6" style={{ color: '#93afd4' }}>
            Filial de Clínica Las Condes desde 1995
          </p>
          <p className="text-base max-w-2xl mx-auto leading-relaxed" style={{ color: '#7fa8cb' }}>
            Nacimos con el propósito de ofrecer seguros de salud individuales respaldados
            por la mejor clínica de Chile. Hoy protegemos a más de 170.000 familias
            con coberturas de alto estándar médico.
          </p>
        </div>
      </section>

      {/* ── Misión y Visión ────────────────────────────────────────────────────── */}
      <section className="py-16 lg:py-20" style={{ backgroundColor: '#f8fafc' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div
              className="bg-white rounded-2xl p-8 shadow-sm"
              style={{ border: '1px solid #e8edf4' }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                style={{ backgroundColor: '#eff6ff' }}
              >
                <svg className="w-6 h-6" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold mb-3" style={{ color: '#1b365d' }}>Nuestra Misión</h2>
              <p className="text-sm leading-relaxed" style={{ color: '#4a5568' }}>
                Ofrecer seguros de salud individuales de alta calidad que brinden tranquilidad
                financiera y acceso preferente a la atención médica de Clínica Las Condes,
                el prestador referente de la salud privada en Chile.
              </p>
            </div>

            <div
              className="bg-white rounded-2xl p-8 shadow-sm"
              style={{ border: '1px solid #e8edf4' }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                style={{ backgroundColor: '#f0fdf4' }}
              >
                <svg className="w-6 h-6" style={{ color: '#15803d' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                    d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold mb-3" style={{ color: '#1b365d' }}>Nuestra Visión</h2>
              <p className="text-sm leading-relaxed" style={{ color: '#4a5568' }}>
                Ser la compañía de seguros de salud individual líder en Chile, reconocida
                por la excelencia en el servicio al cliente, la innovación tecnológica y
                el respaldo del prestigio médico de Clínica Las Condes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Números ───────────────────────────────────────────────────────────── */}
      <section className="py-16 lg:py-20" style={{ backgroundColor: '#1b365d' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-black text-white mb-2">
              Seguros CLC en números
            </h2>
            <p style={{ color: '#93afd4' }} className="text-sm">
              Más de tres décadas de crecimiento sostenido al servicio de las familias chilenas
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {NUMEROS.map(({ valor, desc }) => (
              <div
                key={desc}
                className="text-center rounded-2xl p-6"
                style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <p className="text-3xl font-black mb-1" style={{ color: '#a6bf00' }}>{valor}</p>
                <p className="text-xs leading-snug font-medium" style={{ color: '#93afd4' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Nuestro Respaldo ───────────────────────────────────────────────────── */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Texto */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#a6bf00' }}>
                Nuestro respaldo
              </p>
              <h2 className="text-2xl md:text-3xl font-black mb-4" style={{ color: '#1b365d' }}>
                Respaldados por Clínica Las Condes
              </h2>
              <p className="text-sm leading-relaxed mb-4" style={{ color: '#4a5568' }}>
                Seguros CLC es filial de Clínica Las Condes, el centro médico privado
                más reconocido y premiado de Chile. Este vínculo nos permite ofrecer
                a nuestros asegurados algo único: acceso preferente y con descuentos
                especiales a todas las especialidades y tecnología de punta de CLC.
              </p>
              <p className="text-sm leading-relaxed mb-6" style={{ color: '#4a5568' }}>
                Al contratar un seguro CLC, no solo compras cobertura financiera —
                obtienes acceso a la excelencia médica que Clínica Las Condes ha
                construido durante más de 50 años.
              </p>
              <a
                href="https://www.clinicalascondes.cl"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold transition-colors hover:underline"
                style={{ color: '#345fb9' }}
              >
                Conocer Clínica Las Condes
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>

            {/* Card CLC */}
            <div
              className="rounded-2xl overflow-hidden shadow-lg"
              style={{ border: '1px solid #e8edf4' }}
            >
              <div className="p-8" style={{ backgroundColor: '#1b365d' }}>
                <div className="flex items-center gap-4 mb-5">
                  <svg width="48" height="55" viewBox="0 0 36 42" fill="none" aria-hidden="true">
                    <path d="M18 1L2 8.5V21C2 30.8 9.4 39.8 18 42C26.6 39.8 34 30.8 34 21V8.5L18 1Z"
                      fill="rgba(255,255,255,0.15)"/>
                    <path d="M18 7.5L8 13V21C8 27.8 12.6 34 18 36C23.4 34 28 27.8 28 21V13L18 7.5Z"
                      fill="rgba(52,95,185,0.5)"/>
                    <rect x="15.5" y="14.5" width="5" height="13" rx="1.5" fill="white"/>
                    <rect x="11.5" y="18.5" width="13" height="5" rx="1.5" fill="#a6bf00"/>
                  </svg>
                  <div>
                    <p className="text-white font-black text-lg">Seguros CLC</p>
                    <p className="text-sm" style={{ color: '#93afd4' }}>Filial de Clínica Las Condes</p>
                  </div>
                </div>
                <ul className="space-y-2">
                  {[
                    'Prestador preferente exclusivo',
                    'Descuentos especiales en CLC',
                    'Agendamiento prioritario',
                    'Atención de urgencia inmediata',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm" style={{ color: '#93afd4' }}>
                      <svg className="w-4 h-4 flex-shrink-0" style={{ color: '#a6bf00' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-5 bg-white text-center">
                <p className="text-xs" style={{ color: '#9aaabf' }}>
                  Lo Fontecilla 441, Las Condes, Santiago
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Regulación CMF ─────────────────────────────────────────────────────── */}
      <section className="py-14 lg:py-16" style={{ backgroundColor: '#f8fafc' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="bg-white rounded-2xl p-8 flex flex-col md:flex-row items-start md:items-center gap-6 shadow-sm"
            style={{ border: '1px solid #e8edf4' }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: '#eff6ff' }}
            >
              <svg className="w-7 h-7" style={{ color: '#345fb9' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                  d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-1" style={{ color: '#1b365d' }}>
                Fiscalizados por la CMF
              </h3>
              <p className="text-sm leading-relaxed mb-2" style={{ color: '#4a5568' }}>
                Seguros CLC S.A. opera bajo la supervisión de la Comisión para el Mercado
                Financiero (CMF), el organismo regulador del mercado asegurador en Chile.
                Esto garantiza que nuestras pólizas cumplen con todos los estándares
                legales y financieros exigidos por la normativa vigente.
              </p>
              <p className="text-xs" style={{ color: '#9aaabf' }}>
                Código de registro CMF: SVS-1140 · RUT: 76.356.771-K
              </p>
            </div>
            <a
              href="https://www.cmfchile.cl"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
              style={{ backgroundColor: '#eff6ff', color: '#345fb9' }}
            >
              Ver en CMF
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* ── CTA final ─────────────────────────────────────────────────────────── */}
      <section className="py-14 bg-white text-center">
        <div className="max-w-xl mx-auto px-4">
          <h2 className="text-2xl font-black mb-3" style={{ color: '#1b365d' }}>
            ¿Listo para proteger a tu familia?
          </h2>
          <p className="text-sm mb-6" style={{ color: '#6b7280' }}>
            Cotiza en 5 minutos y descubre el plan perfecto para ti.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/seguros"
              className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-sm font-bold text-white transition-all hover:brightness-105"
              style={{ backgroundColor: '#a6bf00' }}
            >
              Cotizar ahora
            </Link>
            <Link
              href="/contacto"
              className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-sm font-semibold transition-all hover:bg-gray-50"
              style={{ border: '1.5px solid #e8edf4', color: '#1b365d' }}
            >
              Hablar con un ejecutivo
            </Link>
          </div>
        </div>
      </section>

      <BackToTop />
    </>
  )
}
