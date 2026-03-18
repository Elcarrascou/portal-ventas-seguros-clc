// Términos y Condiciones — Server Component estático
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Términos y Condiciones | Seguros CLC',
  description: 'Conoce los términos y condiciones de uso del sitio web y servicios de Seguros CLC S.A.',
}

const SECCIONES = [
  {
    titulo: '1. Identificación de la empresa',
    contenido: `Seguros CLC S.A., RUT 76.356.771-K, es una compañía de seguros constituida bajo las leyes de la República de Chile, domiciliada en Lo Fontecilla 441, Las Condes, Santiago. Es filial de Clínica Las Condes y se encuentra regulada y fiscalizada por la Comisión para el Mercado Financiero (CMF).`,
  },
  {
    titulo: '2. Aceptación de los términos',
    contenido: `Al utilizar este portal y contratar cualquiera de los productos ofrecidos, el usuario acepta los presentes términos y condiciones en su totalidad. Estos términos se encuentran vigentes desde el 01 de octubre de 2015 y pueden ser modificados en cualquier momento, siendo publicadas las actualizaciones en este mismo sitio.`,
  },
  {
    titulo: '3. Descripción del servicio',
    contenido: `Este portal permite a los usuarios obtener cotizaciones y contratar seguros individuales de salud y vida ofrecidos por Seguros CLC S.A. Los productos disponibles incluyen seguros catastróficos, oncológicos, cardiológicos, escolares y de recién nacidos, entre otros. El prestador preferente exclusivo es Clínica Las Condes.`,
  },
  {
    titulo: '4. Proceso de contratación y pagos',
    contenido: `La contratación de seguros a través de este portal se realiza en línea. El pago de primas se procesa a través de Webpay, plataforma de pagos electrónicos de Transbank S.A., bajo las condiciones y seguridad que esta empresa provee. Los precios se expresan en Unidades de Fomento (UF) y su equivalente en pesos chilenos es referencial al valor de la UF del día.`,
  },
  {
    titulo: '5. Vigencia y renovación',
    contenido: `Los seguros contratados tendrán la vigencia establecida en las condiciones generales de cada póliza. La renovación automática estará sujeta a las condiciones del contrato respectivo. Seguros CLC S.A. se reserva el derecho de no renovar una póliza en los casos y condiciones establecidos en la normativa vigente.`,
  },
  {
    titulo: '6. Tratamiento de datos personales',
    contenido: `Los datos personales proporcionados por el usuario serán tratados conforme a la Ley N° 19.628 sobre Protección de la Vida Privada y sus modificaciones. Para mayor información, revisa nuestra Política de Privacidad.`,
  },
  {
    titulo: '7. Responsabilidad',
    contenido: `Seguros CLC S.A. no será responsable por daños o perjuicios derivados del uso inadecuado del portal, ni por fallas técnicas ajenas a su control. Las coberturas y exclusiones de cada seguro se rigen exclusivamente por las condiciones generales de la póliza respectiva.`,
  },
  {
    titulo: '8. Ley aplicable y jurisdicción',
    contenido: `Los presentes términos se rigen por la ley chilena. Cualquier controversia que surja en relación con estos términos será sometida a la jurisdicción de los tribunales ordinarios de justicia de Santiago de Chile.`,
  },
]

export default function TerminosPage() {
  return (
    <div className="min-h-[70vh] py-12 md:py-16" style={{ backgroundColor: '#f8fafc' }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        {/* Encabezado */}
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#a6bf00' }}>
            Legal
          </p>
          <h1 className="text-3xl font-black mb-3" style={{ color: '#1b365d' }}>
            Términos y Condiciones
          </h1>
          <p className="text-sm" style={{ color: '#9aaabf' }}>
            Vigente desde el 01 de octubre de 2015. Última actualización: enero 2025.
          </p>
          <div className="mt-5 h-px" style={{ backgroundColor: '#e8edf4' }} />
        </div>

        {/* Secciones */}
        <div className="flex flex-col gap-8">
          {SECCIONES.map(({ titulo, contenido }) => (
            <article key={titulo}>
              <h2 className="text-base font-bold mb-2" style={{ color: '#1b365d' }}>
                {titulo}
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: '#4a5568' }}>
                {contenido}
              </p>
            </article>
          ))}
        </div>

        {/* Footer de la página */}
        <div className="mt-12 pt-8 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" style={{ borderColor: '#e8edf4' }}>
          <p className="text-xs" style={{ color: '#9aaabf' }}>
            © {new Date().getFullYear()} Seguros CLC S.A. · Supervisado por la CMF
          </p>
          <div className="flex items-center gap-4 text-xs" style={{ color: '#345fb9' }}>
            <Link href="/privacidad" className="hover:underline">Política de Privacidad</Link>
            <Link href="/cmf" className="hover:underline">Información CMF</Link>
            <Link href="/" className="hover:underline">Volver al inicio</Link>
          </div>
        </div>

      </div>
    </div>
  )
}
