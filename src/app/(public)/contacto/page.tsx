// Página de contacto pública
// URL: /contacto

import type { Metadata } from 'next'
import ContactoForm from '@/components/contacto/contacto-form'
import BackToTop from '@/components/ui/back-to-top'

export const metadata: Metadata = {
  title: 'Contacto | Seguros CLC',
  description: 'Contáctanos y nuestro equipo te responderá en menos de 24 horas hábiles.',
}

// Datos de contacto estáticos — son configuración, no datos de negocio
const INFO_CONTACTO = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
      </svg>
    ),
    titulo: 'Teléfono',
    valor: '22 610 7000',
    href: 'tel:+56226107000',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
    ),
    titulo: 'Email',
    valor: 'contacto@segurosclc.cl',
    href: 'mailto:contacto@segurosclc.cl',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
      </svg>
    ),
    titulo: 'Dirección',
    valor: 'Estoril 450, Edificio Gris Piso -1, Clínica Las Condes',
    href: null,
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    titulo: 'Horario de atención',
    valor: 'Lunes a Viernes 8:30 a 18:00 hrs',
    href: null,
  },
] as const

export default function ContactoPage() {
  return (
    <>
      {/* Hero */}
      <section
        className="pt-24 pb-10 md:pt-28 md:pb-12"
        style={{ backgroundColor: '#1b365d' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#a6bf00' }}>
            Estamos para ayudarte
          </p>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">
            ¿En qué podemos ayudarte?
          </h1>
          <p className="text-base" style={{ color: '#93afd4' }}>
            Nuestro equipo te responderá en menos de 24 horas hábiles
          </p>
        </div>
      </section>

      {/* Contenido principal — 2 columnas en desktop */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-14">

          {/* ── Columna izquierda: Formulario ── */}
          <div className="lg:col-span-3 order-2 lg:order-1">
            <div
              className="bg-white rounded-2xl shadow-sm p-6 md:p-8"
              style={{ border: '1px solid #e8edf4' }}
            >
              <h2 className="text-lg font-bold mb-6" style={{ color: '#1b365d' }}>
                Envíanos un mensaje
              </h2>
              <ContactoForm />
            </div>
          </div>

          {/* ── Columna derecha: Info de contacto ── */}
          <div className="lg:col-span-2 order-1 lg:order-2 space-y-6">
            {/* Tarjetas de info */}
            <div className="space-y-3">
              {INFO_CONTACTO.map((item) => (
                <div
                  key={item.titulo}
                  className="flex items-start gap-4 bg-white rounded-xl p-4"
                  style={{ border: '1px solid #e8edf4' }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: '#eff6ff', color: '#345fb9' }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: '#9aaabf' }}>
                      {item.titulo}
                    </p>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="text-sm font-medium transition-colors hover:underline"
                        style={{ color: '#1b365d' }}
                      >
                        {item.valor}
                      </a>
                    ) : (
                      <p className="text-sm font-medium leading-snug" style={{ color: '#1b365d' }}>
                        {item.valor}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Mapa embed Clínica Las Condes */}
            <div className="rounded-2xl overflow-hidden shadow-sm" style={{ border: '1px solid #e8edf4' }}>
              <iframe
                title="Ubicación Clínica Las Condes"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3330.3453!2d-70.5969!3d-33.4099!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9662cf5a9f9c9b8f%3A0x1a4b7c8d9e0f1234!2sCl%C3%ADnica%20Las%20Condes!5e0!3m2!1ses!2scl!4v1234567890"
                width="100%"
                height="220"
                style={{ border: 0, display: 'block' }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Nota */}
            <p className="text-xs leading-relaxed" style={{ color: '#9aaabf' }}>
              También puedes encontrarnos directamente en{' '}
              <strong className="font-semibold" style={{ color: '#1b365d' }}>Clínica Las Condes</strong>,
              oficina de Seguros CLC, Edificio Gris Piso -1.
            </p>
          </div>
        </div>
      </section>

      <BackToTop />
    </>
  )
}
