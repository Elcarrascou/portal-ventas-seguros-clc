'use client'
// Solicitar eliminación de carga en una póliza
// URL: /portal/endosos/[id]/eliminar

import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function EliminarCargaPage() {
  const { id: cargaId } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const router = useRouter()

  const poliza = searchParams.get('poliza') ?? '—'
  const nombreCarga = searchParams.get('nombre') ?? 'Carga'

  const [motivo, setMotivo]         = useState('')
  const [enviando, setEnviando]     = useState(false)
  const [error, setError]           = useState<string | null>(null)
  const [confirmado, setConfirmado] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!motivo.trim()) { setError('Indica el motivo de la solicitud.'); return }

    setEnviando(true); setError(null)
    const supabase = createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    // Crear solicitud de eliminación de carga en tabla solicitudes_carga
    const { error: err } = await supabase
      .from('solicitudes_carga')
      .upsert({
        carga_id:  cargaId,
        user_id:   user.id,
        tipo:      'eliminacion',
        motivo:    motivo.trim(),
        estado:    'pendiente_eliminacion',
      }, { onConflict: 'carga_id' })

    if (err) {
      setError('Error al enviar la solicitud. Inténtalo nuevamente.')
      setEnviando(false)
      return
    }

    // Notificación interna
    await supabase.from('notificaciones').insert({
      user_id: user.id,
      tipo:    'endoso',
      titulo:  'Solicitud de endoso recibida',
      mensaje: `Tu solicitud de eliminación de ${nombreCarga} fue recibida y está en revisión.`,
      metadata: { url: '/portal/endosos' },
    })

    setConfirmado(true)
    setEnviando(false)
  }

  if (confirmado) {
    return (
      <div className="p-6 lg:p-8 max-w-lg">
        <div
          className="rounded-2xl p-8 text-center"
          style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#dcfce7' }}
          >
            <svg className="w-7 h-7" style={{ color: '#15803d' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-lg font-bold mb-2" style={{ color: '#1b365d' }}>Solicitud enviada</h2>
          <p className="text-sm text-gray-500 mb-6">
            Tu solicitud de eliminación de <strong>{nombreCarga}</strong> fue recibida.
            Nuestro equipo la revisará en los próximos días hábiles.
          </p>
          <Link
            href="/portal/endosos"
            className="inline-block px-6 py-2.5 rounded-full text-sm font-bold text-white"
            style={{ backgroundColor: '#345fb9' }}
          >
            Volver a Endosos
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-lg">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
        <Link href="/portal/endosos" className="hover:underline" style={{ color: '#345fb9' }}>
          Endosos
        </Link>
        <span>/</span>
        <span className="text-gray-600">Solicitar eliminación</span>
      </nav>

      {/* Encabezado */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Solicitar eliminación de carga</h1>
        <p className="mt-1 text-sm text-gray-500">
          Póliza <strong>{poliza}</strong> · Asegurado: <strong>{nombreCarga}</strong>
        </p>
      </div>

      {/* Aviso */}
      <div
        className="rounded-xl p-4 mb-6 text-sm leading-relaxed"
        style={{ backgroundColor: '#fef3c7', border: '1px solid #fbbf24', color: '#92400e' }}
      >
        <strong>Atención:</strong> Esta acción eliminará a <strong>{nombreCarga}</strong> como beneficiario
        de la póliza. La solicitud quedará sujeta a revisión y aprobación por parte de Seguros CLC.
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="motivo"
            className="block text-sm font-semibold mb-1.5"
            style={{ color: '#1b365d' }}
          >
            Motivo de la eliminación
          </label>
          <textarea
            id="motivo"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            rows={4}
            placeholder="Ej: La carga ya no depende del titular, cambio de plan de salud, etc."
            className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
            style={{
              border: error ? '2px solid #ef4444' : '1.5px solid #e8edf4',
              color: '#1b365d',
              backgroundColor: '#f8fafc',
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = '#345fb9'; e.currentTarget.style.backgroundColor = '#fff' }}
            onBlur={(e)  => { e.currentTarget.style.borderColor = error ? '#ef4444' : '#e8edf4'; e.currentTarget.style.backgroundColor = '#f8fafc' }}
          />
          {error && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{error}</p>}
        </div>

        <div className="flex gap-3">
          <Link
            href="/portal/endosos"
            className="flex-1 text-center py-3 rounded-full text-sm font-semibold border"
            style={{ borderColor: '#e8edf4', color: '#6b7280' }}
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={enviando}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold text-white transition-all disabled:opacity-60"
            style={{ backgroundColor: '#ef4444' }}
          >
            {enviando ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'rgba(255,255,255,0.4)', borderTopColor: 'transparent' }} />
                Enviando...
              </>
            ) : 'Solicitar eliminación'}
          </button>
        </div>
      </form>
    </div>
  )
}
