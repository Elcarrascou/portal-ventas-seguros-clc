// Política de Privacidad — Server Component estático
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Política de Privacidad | Seguros CLC',
  description: 'Conoce cómo Seguros CLC S.A. protege y gestiona tus datos personales.',
}

const SECCIONES = [
  {
    titulo: '1. Responsable del tratamiento',
    contenido: `Seguros CLC S.A., filial de Clínica Las Condes, domiciliada en Lo Fontecilla 441, Las Condes, Santiago, es la responsable del tratamiento de los datos personales que los usuarios proporcionan a través de este portal.`,
  },
  {
    titulo: '2. Datos que recopilamos',
    contenido: `Recopilamos los siguientes datos personales para prestar nuestros servicios: nombre completo, RUT, número de serie de la cédula de identidad, fecha de nacimiento, dirección de correo electrónico, número de teléfono, sistema de salud (FONASA o Isapre), y datos de personas a cargo (cargas familiares) cuando corresponda.`,
  },
  {
    titulo: '3. Finalidad del tratamiento',
    contenido: `Los datos recopilados se utilizan exclusivamente para: (a) gestionar la cotización y contratación de seguros; (b) contactar al usuario para completar procesos de contratación; (c) verificar la identidad del titular mediante el Registro Civil de Chile; (d) cumplir con obligaciones regulatorias ante la CMF; (e) enviar información relevante sobre el seguro contratado.`,
  },
  {
    titulo: '4. No compartimos datos con terceros',
    contenido: `Seguros CLC S.A. no comparte, vende ni cede datos personales a terceros con fines comerciales. Solo podremos compartir información cuando: (a) sea requerido por orden judicial o mandato legal; (b) sea necesario para cumplir obligaciones regulatorias ante la CMF u otros organismos; (c) el usuario haya otorgado su consentimiento expreso.`,
  },
  {
    titulo: '5. Almacenamiento y seguridad',
    contenido: `Los datos personales se almacenan en servidores seguros con cifrado en tránsito (TLS) y en reposo. Utilizamos proveedores de infraestructura cloud con estándares internacionales de seguridad. Implementamos controles de acceso para garantizar que solo el personal autorizado pueda acceder a los datos.`,
  },
  {
    titulo: '6. Plazo de conservación',
    contenido: `Los datos se conservan durante la vigencia de la relación contractual y por el período adicional exigido por la normativa aplicable. Los datos de cotizaciones no convertidas en pólizas se eliminan a los 24 meses de la cotización.`,
  },
  {
    titulo: '7. Derechos del titular',
    contenido: `De conformidad con la Ley N° 19.628 y sus modificaciones, el titular de los datos tiene derecho a: acceder a sus datos personales, rectificar datos inexactos, solicitar la eliminación de sus datos y oponerse al tratamiento. Para ejercer estos derechos, envía una solicitud a contacto@segurosclc.cl, indicando tu nombre completo y RUT.`,
  },
  {
    titulo: '8. Uso de cookies',
    contenido: `Este sitio puede utilizar cookies técnicas necesarias para su correcto funcionamiento y cookies analíticas para medir el uso del portal. No utilizamos cookies de seguimiento publicitario. Puedes configurar tu navegador para rechazar cookies, aunque esto puede afectar la funcionalidad del sitio.`,
  },
  {
    titulo: '9. Contacto',
    contenido: `Para consultas sobre el tratamiento de tus datos personales, comunícate con nosotros en: contacto@segurosclc.cl o al teléfono 22 610 7000, de lunes a viernes de 9:00 a 18:00 horas.`,
  },
]

export default function PrivacidadPage() {
  return (
    <div className="min-h-[70vh] py-12 md:py-16" style={{ backgroundColor: '#f8fafc' }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        {/* Encabezado */}
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#a6bf00' }}>
            Legal
          </p>
          <h1 className="text-3xl font-black mb-3" style={{ color: '#1b365d' }}>
            Política de Privacidad
          </h1>
          <p className="text-sm" style={{ color: '#9aaabf' }}>
            Última actualización: enero 2025. Rige el tratamiento de datos personales en este portal.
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
            <Link href="/terminos" className="hover:underline">Términos y Condiciones</Link>
            <Link href="/cmf" className="hover:underline">Información CMF</Link>
            <Link href="/" className="hover:underline">Volver al inicio</Link>
          </div>
        </div>

      </div>
    </div>
  )
}
