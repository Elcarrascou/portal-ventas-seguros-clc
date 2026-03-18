'use client'

// Formulario para denunciar un nuevo siniestro
// URL: /portal/siniestros/nuevo

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { enviarEmail } from '@/lib/email/enviar-email'
import { emailConfirmacionSiniestro } from '@/lib/email/templates'

const MAX_ARCHIVOS   = 5
const MAX_BYTES      = 5 * 1024 * 1024 // 5 MB
const MIME_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

interface Contrato {
  id: string
  numero_poliza: string
  cotizacion: { producto: { nombre: string } } | null
}

interface ArchivoPreview {
  file: File
  preview: string | null // URL de objeto para imágenes
}

export default function NuevoSiniestroPage() {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)

  const [userId, setUserId]         = useState<string | null>(null)
  const [userEmail, setUserEmail]   = useState('')
  const [userNombre, setUserNombre] = useState('')
  const [contratos, setContratos]   = useState<Contrato[]>([])
  const [cargando, setCargando]     = useState(true)

  // Campos del formulario
  const [contratoId, setContratoId]           = useState('')
  const [fechaOcurrencia, setFechaOcurrencia] = useState('')
  const [descripcion, setDescripcion]         = useState('')
  const [montoUF, setMontoUF]                 = useState('')
  const [archivos, setArchivos]               = useState<ArchivoPreview[]>([])

  // Estado de envío
  const [enviando, setEnviando]   = useState(false)
  const [error, setError]         = useState<string | null>(null)

  // Cargar datos del usuario y contratos activos
  useEffect(() => {
    async function init() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUserId(user.id)
      setUserEmail(user.email ?? '')
      const { data: perfil } = await supabase
        .from('perfiles').select('nombre').eq('id', user.id).maybeSingle()
      setUserNombre(perfil?.nombre ?? '')

      const { data } = await supabase
        .from('contratos')
        .select('id, numero_poliza, cotizacion:cotizaciones(producto:productos(nombre))')
        .eq('user_id', user.id)
        .eq('estado', 'vigente')

      setContratos((data as unknown as Contrato[]) ?? [])
      if (data && data.length === 1) setContratoId(data[0].id)
      setCargando(false)
    }
    init()
  }, [router])

  // Limpiar URLs de objetos al desmontar
  useEffect(() => {
    return () => {
      archivos.forEach((a) => { if (a.preview) URL.revokeObjectURL(a.preview) })
    }
  }, [archivos])

  function agregarArchivos(files: FileList | null) {
    if (!files) return
    const nuevos: ArchivoPreview[] = []
    let errMsg = ''

    for (const file of Array.from(files)) {
      if (archivos.length + nuevos.length >= MAX_ARCHIVOS) {
        errMsg = `Máximo ${MAX_ARCHIVOS} archivos permitidos.`
        break
      }
      if (!MIME_PERMITIDOS.includes(file.type)) {
        errMsg = `Tipo de archivo no permitido: ${file.name}`
        continue
      }
      if (file.size > MAX_BYTES) {
        errMsg = `${file.name} supera los 5 MB.`
        continue
      }
      const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : null
      nuevos.push({ file, preview })
    }

    if (errMsg) setError(errMsg)
    setArchivos((prev) => [...prev, ...nuevos])
  }

  function quitarArchivo(index: number) {
    setArchivos((prev) => {
      const arr = [...prev]
      if (arr[index].preview) URL.revokeObjectURL(arr[index].preview!)
      arr.splice(index, 1)
      return arr
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!contratoId || !fechaOcurrencia || !descripcion.trim()) {
      setError('Completa todos los campos obligatorios.')
      return
    }

    setEnviando(true)
    const supabase = createClient()

    try {
      // 1. Insertar siniestro
      const { data: siniestro, error: errSin } = await supabase
        .from('siniestros')
        .insert({
          contrato_id: contratoId,
          user_id: userId,
          descripcion: descripcion.trim(),
          fecha_evento: fechaOcurrencia,
          valor_prestacion_uf: montoUF ? parseFloat(montoUF) : null,
        })
        .select('id')
        .single()

      if (errSin || !siniestro) throw new Error(errSin?.message ?? 'Error al crear el siniestro')

      // 2. Subir archivos y registrar en documentos_siniestro
      for (const { file } of archivos) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const path = `${userId}/${siniestro.id}/${Date.now()}_${safeName}`

        const { error: errUp } = await supabase.storage
          .from('documentos-siniestros')
          .upload(path, file, { contentType: file.type })

        if (errUp) {
          console.warn('Error al subir archivo:', errUp.message)
          continue
        }

        await supabase.from('documentos_siniestro').insert({
          siniestro_id: siniestro.id,
          user_id: userId,
          nombre_archivo: file.name,
          tipo_mime: file.type,
          storage_path: path,
        })
      }

      // 3. Notificación al usuario
      await supabase.from('notificaciones').insert({
        user_id: userId,
        tipo:    'siniestro_actualizado',
        titulo:  'Siniestro ingresado correctamente',
        mensaje: 'Tu denuncia fue recibida. Te notificaremos cuando sea revisada.',
        metadata: { url: '/portal/siniestros' },
      })

      // 4. Email de confirmación (best-effort)
      if (userEmail) {
        const fecha = new Date().toLocaleDateString('es-CL', { day: '2-digit', month: 'long', year: 'numeric' })
        enviarEmail(
          userEmail,
          'Denuncia de siniestro registrada — Seguros CLC',
          emailConfirmacionSiniestro({
            nombre:          userNombre || 'Asegurado',
            numeroSiniestro: siniestro.id.slice(0, 8).toUpperCase(),
            descripcion:     descripcion.trim().slice(0, 120),
            fechaDenuncia:   fecha,
          }),
        ).catch(() => { /* best-effort */ })
      }

      // 5. Redirigir con mensaje de éxito
      router.push('/portal/siniestros?success=1')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error. Inténtalo de nuevo.')
      setEnviando(false)
    }
  }

  if (cargando) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#345fb9', borderTopColor: 'transparent' }} />
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
        <Link href="/portal/siniestros" className="hover:underline">Siniestros</Link>
        <span>›</span>
        <span className="font-medium" style={{ color: '#1b365d' }}>Nuevo Siniestro</span>
      </nav>

      <h1 className="text-2xl font-bold mb-2" style={{ color: '#1b365d' }}>
        Denunciar Siniestro
      </h1>
      <p className="text-sm text-gray-500 mb-8">
        Completa el formulario y adjunta los documentos del evento. Un ejecutivo revisará tu solicitud.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Selector de contrato */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
            Póliza afectada <span className="text-red-500">*</span>
          </label>
          {contratos.length === 0 ? (
            <p className="text-sm text-amber-600 bg-amber-50 rounded-xl px-4 py-3">
              No tienes pólizas activas. Contrata un seguro para poder denunciar siniestros.
            </p>
          ) : (
            <select
              value={contratoId}
              onChange={(e) => setContratoId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
              style={{ borderColor: '#e8edf4', color: '#1b365d' }}
              required
            >
              <option value="">Selecciona una póliza</option>
              {contratos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.cotizacion?.producto?.nombre ?? 'Seguro'} · Póliza {c.numero_poliza}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Fecha del evento */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
            Fecha del evento <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={fechaOcurrencia}
            onChange={(e) => setFechaOcurrencia(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
            style={{ borderColor: '#e8edf4', color: '#1b365d' }}
            required
          />
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
            Descripción del evento <span className="text-red-500">*</span>
          </label>
          <textarea
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            rows={4}
            placeholder="Describe brevemente qué ocurrió, el diagnóstico y el tratamiento recibido..."
            className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2 resize-none"
            style={{ borderColor: '#e8edf4', color: '#1b365d' }}
            required
            maxLength={1000}
          />
          <p className="text-xs text-gray-400 mt-1 text-right">{descripcion.length}/1000</p>
        </div>

        {/* Monto */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
            Valor estimado de la prestación (UF)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">UF</span>
            <input
              type="number"
              value={montoUF}
              onChange={(e) => setMontoUF(e.target.value)}
              placeholder="0.00"
              min="0"
              step="0.01"
              className="w-full pl-12 pr-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
              style={{ borderColor: '#e8edf4', color: '#1b365d' }}
            />
          </div>
        </div>

        {/* Upload de documentos */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>
            Documentos de respaldo
          </label>
          <p className="text-xs text-gray-400 mb-3">
            Sube boletas, recetas o imágenes. Máximo {MAX_ARCHIVOS} archivos · 5 MB c/u · JPG, PNG, PDF
          </p>

          {/* Zona de drop */}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={archivos.length >= MAX_ARCHIVOS}
            className="w-full border-2 border-dashed rounded-xl py-8 text-sm text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ borderColor: '#e8edf4' }}
          >
            <svg className="w-8 h-8 mx-auto mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            {archivos.length >= MAX_ARCHIVOS
              ? 'Límite de archivos alcanzado'
              : 'Haz clic para seleccionar archivos'
            }
          </button>

          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            multiple
            className="hidden"
            onChange={(e) => agregarArchivos(e.target.files)}
          />

          {/* Vista previa */}
          {archivos.length > 0 && (
            <div className="mt-3 space-y-2">
              {archivos.map((a, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 bg-white rounded-xl border"
                  style={{ borderColor: '#e8edf4' }}
                >
                  {a.preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.preview} alt={a.file.name} className="w-10 h-10 object-cover rounded-lg flex-shrink-0" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#e8edf4' }}>
                      <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                      </svg>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: '#1b365d' }}>{a.file.name}</p>
                    <p className="text-xs text-gray-400">{(a.file.size / 1024).toFixed(0)} KB</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => quitarArchivo(i)}
                    className="flex-shrink-0 text-gray-300 hover:text-red-500 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3 border border-red-100">
            {error}
          </div>
        )}

        {/* Acciones */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={enviando || contratos.length === 0}
            className="flex-1 py-3 rounded-xl font-semibold text-white text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
            style={{ backgroundColor: '#a6bf00' }}
          >
            {enviando ? 'Enviando...' : 'Enviar Denuncia'}
          </button>
          <Link
            href="/portal/siniestros"
            className="px-5 py-3 rounded-xl font-medium text-sm border transition-colors hover:bg-gray-50"
            style={{ color: '#5a6e8a', borderColor: '#e8edf4' }}
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  )
}
