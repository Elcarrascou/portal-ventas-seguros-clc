'use client'
// Página de preguntas frecuentes
// URL: /faq

import { useState } from 'react'
import Link from 'next/link'
import BackToTop from '@/components/ui/back-to-top'

// ── Datos del FAQ — textos informativos, no datos de Supabase ──────────────────
const SECCIONES = [
  {
    titulo: 'Sobre los Seguros',
    preguntas: [
      {
        pregunta: '¿Qué es un seguro catastrófico?',
        respuesta: 'Un seguro catastrófico cubre los gastos médicos de alto costo que superan un deducible anual. Está diseñado para protegerte ante enfermedades o accidentes graves que implican hospitalizaciones, cirugías o tratamientos prolongados en Clínica Las Condes.',
      },
      {
        pregunta: '¿Cuál es la diferencia entre Fonasa e Isapre?',
        respuesta: 'Fonasa es el seguro público de salud del Estado de Chile, mientras que Isapre es un seguro privado. Seguros CLC ofrece productos específicos para cada sistema: el Seguro Vive CLC Fonasa para asegurados del Fonasa, y el Seguro Vive CLC Isapre para asegurados de una Isapre.',
      },
      {
        pregunta: '¿Qué es el deducible?',
        respuesta: 'El deducible es el monto mínimo en UF que debes pagar por tus gastos médicos antes de que entre en funcionamiento el seguro. Por ejemplo, si tu deducible es 50 UF anuales, el seguro cubre los gastos que excedan ese monto durante el año.',
      },
      {
        pregunta: '¿Qué son las preexistencias?',
        respuesta: 'Las preexistencias son enfermedades, lesiones o condiciones médicas que existían antes de contratar el seguro. Dependiendo del tipo de póliza, algunas preexistencias pueden tener períodos de carencia o exclusiones específicas. Al cotizar, un ejecutivo te informará sobre las condiciones aplicables a tu caso.',
      },
      {
        pregunta: '¿Puedo tener más de un seguro?',
        respuesta: 'Sí, puedes contratar más de un seguro CLC. Por ejemplo, puedes combinar un Seguro Vive CLC con el Seguro Oncológico para tener una cobertura más amplia. No obstante, no se puede cobrar dos veces por el mismo gasto médico.',
      },
    ],
  },
  {
    titulo: 'Contratación',
    preguntas: [
      {
        pregunta: '¿Cómo cotizo un seguro?',
        respuesta: 'Puedes cotizar directamente en nuestro sitio web haciendo clic en "Cotiza tu seguro". El proceso toma menos de 5 minutos: seleccionas el tipo de seguro, ingresas algunos datos básicos y eliges el plan que más se ajuste a tus necesidades. Un ejecutivo te contactará para finalizar la contratación.',
      },
      {
        pregunta: '¿Qué documentos necesito para contratar?',
        respuesta: 'Para contratar necesitas: cédula de identidad vigente, número de serie de tu CI (para validación de identidad), comprobante de afiliación a Fonasa o Isapre, y datos bancarios para el pago de prima. Para cargas adicionales (hijos, cónyuge), también se requiere la documentación de cada uno.',
      },
      {
        pregunta: '¿Cuándo empieza a regir el seguro?',
        respuesta: 'La cobertura comienza a partir de la fecha de inicio indicada en la póliza, la cual generalmente coincide con el primer día del mes siguiente a la contratación, siempre que se haya realizado el primer pago de prima.',
      },
      {
        pregunta: '¿Cuál es el período de carencia?',
        respuesta: 'El período de carencia varía según el tipo de seguro y la cobertura. Generalmente, los eventos de urgencia tienen cobertura inmediata, mientras que ciertos tratamientos programados pueden tener un período de carencia de 3 a 6 meses. Los detalles específicos se indican en las condiciones generales de cada póliza.',
      },
      {
        pregunta: '¿Puedo agregar cargas a mi póliza?',
        respuesta: 'Sí, puedes agregar a tu cónyuge, hijos y en algunos casos a tus padres como cargas. El costo de la prima se ajustará según la cantidad y edad de las cargas incorporadas. Para agregar o eliminar cargas, debes solicitar un endoso de tu póliza desde el portal o contactándonos directamente.',
      },
    ],
  },
  {
    titulo: 'Reembolsos y Siniestros',
    preguntas: [
      {
        pregunta: '¿Cómo solicito un reembolso?',
        respuesta: 'Ingresa al Portal del Asegurado y selecciona "Reembolsos" → "Nueva solicitud". Completa el formulario con los datos de la atención médica, adjunta los documentos requeridos (boletas, bonos, informes) y envía la solicitud. Recibirás una confirmación por email.',
      },
      {
        pregunta: '¿Qué documentos necesito para el reembolso?',
        respuesta: 'Los documentos dependen del tipo de atención: para atención ambulatoria necesitas bono de atención (Fonasa o Isapre) y boleta o factura del prestador. Para hospitalización, necesitas además el informe de egreso y el detalle de cuenta del hospital.',
      },
      {
        pregunta: '¿Cuánto tiempo demora el reembolso?',
        respuesta: 'El plazo estándar de revisión es de 5 días hábiles para atenciones ambulatorias y 7 días hábiles para hospitalizaciones. Una vez aprobado, el depósito en tu cuenta bancaria se realiza en 2 días hábiles adicionales.',
      },
      {
        pregunta: '¿Cómo denuncio un siniestro?',
        respuesta: 'Ingresa al Portal del Asegurado y selecciona "Siniestros" → "Nueva denuncia". Describe el evento, indica la fecha de ocurrencia, adjunta la documentación disponible y envía la denuncia. Un liquidador se pondrá en contacto en un plazo de 2 días hábiles.',
      },
      {
        pregunta: '¿Dónde puedo ver el estado de mi siniestro?',
        respuesta: 'En el Portal del Asegurado, en la sección "Siniestros", puedes ver el estado actualizado de todas tus denuncias: en revisión, aprobado, rechazado o cerrado. También recibirás notificaciones por email cada vez que haya una actualización.',
      },
    ],
  },
  {
    titulo: 'Portal del Cliente',
    preguntas: [
      {
        pregunta: '¿Cómo accedo al portal?',
        respuesta: 'Haz clic en "Portal Cliente" en la barra de navegación y luego en "Iniciar sesión". Si aún no tienes cuenta, regístrate con tu email, RUT y número de serie de tu cédula de identidad. Una vez verificado tu email, podrás acceder a todas las funcionalidades.',
      },
      {
        pregunta: '¿Cómo recupero mi contraseña?',
        respuesta: 'En la pantalla de inicio de sesión, haz clic en "¿Olvidaste tu contraseña?" e ingresa tu email. Recibirás un enlace de recuperación en tu correo en los próximos minutos. Si no recibes el email, revisa tu carpeta de spam.',
      },
      {
        pregunta: '¿Puedo ver mis pólizas desde el celular?',
        respuesta: 'Sí, el Portal del Asegurado está completamente optimizado para dispositivos móviles. Puedes ver tus pólizas, solicitar reembolsos, revisar el historial de pagos y descargar certificados directamente desde tu smartphone o tablet.',
      },
    ],
  },
] as const

function AcordeonItem({ pregunta, respuesta }: { pregunta: string; respuesta: string }) {
  const [abierto, setAbierto] = useState(false)

  return (
    <div
      className="border-b last:border-b-0 transition-colors"
      style={{ borderColor: '#e8edf4' }}
    >
      <button
        type="button"
        onClick={() => setAbierto(v => !v)}
        className="w-full flex items-start justify-between gap-4 py-4 text-left transition-colors hover:opacity-80"
        aria-expanded={abierto}
      >
        <span className="text-sm font-semibold leading-snug" style={{ color: '#1b365d' }}>
          {pregunta}
        </span>
        <span
          className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 ${abierto ? 'rotate-180' : ''}`}
          style={{ backgroundColor: abierto ? '#a6bf00' : '#e8edf4', color: abierto ? '#fff' : '#9aaabf' }}
          aria-hidden="true"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>
      {abierto && (
        <p className="pb-4 text-sm leading-relaxed" style={{ color: '#4a5568' }}>
          {respuesta}
        </p>
      )}
    </div>
  )
}

export default function FaqPage() {
  return (
    <>
      {/* Hero */}
      <section className="pt-24 pb-10 md:pt-28 md:pb-12" style={{ backgroundColor: '#1b365d' }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#a6bf00' }}>
            Centro de ayuda
          </p>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">
            Preguntas Frecuentes
          </h1>
          <p className="text-base" style={{ color: '#93afd4' }}>
            Encuentra respuestas a las dudas más comunes sobre nuestros seguros y servicios.
          </p>
        </div>
      </section>

      {/* Secciones FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
        {SECCIONES.map((seccion) => (
          <div key={seccion.titulo}>
            {/* Título de sección */}
            <div className="flex items-center gap-3 mb-5">
              <div
                className="h-px flex-1 max-w-8"
                style={{ backgroundColor: '#a6bf00' }}
              />
              <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: '#a6bf00' }}>
                {seccion.titulo}
              </h2>
              <div className="h-px flex-1" style={{ backgroundColor: '#e8edf4' }} />
            </div>

            <div
              className="bg-white rounded-2xl px-6 shadow-sm"
              style={{ border: '1px solid #e8edf4' }}
            >
              {seccion.preguntas.map((item) => (
                <AcordeonItem key={item.pregunta} {...item} />
              ))}
            </div>
          </div>
        ))}

        {/* CTA final */}
        <div
          className="rounded-2xl p-8 text-center"
          style={{ backgroundColor: '#1b365d' }}
        >
          <p className="text-white font-bold text-lg mb-2">
            ¿No encontraste lo que buscabas?
          </p>
          <p className="text-sm mb-6" style={{ color: '#93afd4' }}>
            Nuestro equipo está listo para ayudarte de manera personalizada.
          </p>
          <Link
            href="/contacto"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-bold text-white transition-all hover:brightness-105"
            style={{ backgroundColor: '#a6bf00' }}
          >
            Contáctanos
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>
      </section>

      <BackToTop />
    </>
  )
}
