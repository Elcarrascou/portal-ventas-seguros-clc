'use client'
// Formulario multi-paso para solicitar reembolso — 4 pasos
// URL: /portal/reembolsos/nuevo

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { formatRut, validateRut } from '@/lib/utils/rut'
import { formatPesos } from '@/constants/uf'
import { enviarEmail } from '@/lib/email/enviar-email'
import { emailConfirmacionReembolso } from '@/lib/email/templates'

// ── Constantes de UI (no son datos de negocio) ─────────────────────────────────
const TIPOS_ATENCION = [
  { value: 'ambulatorio',  label: 'Ambulatorio',  desc: 'Consultas y exámenes' },
  { value: 'hospitalario', label: 'Hospitalario', desc: 'Hospitalización y cirugías' },
  { value: 'dental',       label: 'Dental',       desc: 'Atenciones dentales' },
  { value: 'medicamentos', label: 'Medicamentos', desc: 'Fármacos con receta' },
  { value: 'urgencia',     label: 'Urgencia',     desc: 'Urgencias y emergencias' },
] as const

const BANCOS_CHILE = [
  'Banco de Chile','BancoEstado','Santander','BCI',
  'Scotiabank','Itaú','Falabella','Ripley',
  'Security','BICE','Consorcio','Otro',
]

const TIPOS_CUENTA = [
  { value: 'corriente', label: 'Cuenta Corriente' },
  { value: 'vista',     label: 'Cuenta Vista'     },
  { value: 'ahorro',    label: 'Cuenta de Ahorro' },
] as const

const TIPOS_DOC = [
  { value: 'bono_isapre',    label: 'Bono Isapre',       required: true  },
  { value: 'bono_fonasa',    label: 'Bono Fonasa',        required: false },
  { value: 'boleta',         label: 'Boleta o Factura',  required: true  },
  { value: 'informe_medico', label: 'Informe Médico',    required: false },
  { value: 'receta',         label: 'Receta Médica',     required: false },
]

const MAX_ARCHIVOS = 5
const MAX_BYTES = 5 * 1024 * 1024

interface Contrato {
  id: string
  numero_poliza: string
  cotizacion: { producto: { nombre: string } } | null
}
interface Archivo { file: File; preview: string | null; tipoDoc: string }

// ── Indicador de pasos ─────────────────────────────────────────────────────────
function StepBar({ paso }: { paso: number }) {
  const pasos = ['Atención', 'Montos', 'Documentos', 'Cuenta']
  return (
    <div className="flex items-center gap-0 mb-8">
      {pasos.map((label, i) => {
        const n = i + 1
        const done = paso > n
        const active = paso === n
        return (
          <div key={n} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-shrink-0">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                style={
                  done   ? { backgroundColor: '#a6bf00', color: '#fff' } :
                  active ? { backgroundColor: '#345fb9', color: '#fff' } :
                           { backgroundColor: '#e8edf4', color: '#9aaabf' }
                }
              >
                {done ? '✓' : n}
              </div>
              <span className="text-[10px] mt-0.5 font-medium" style={{ color: active ? '#345fb9' : '#9aaabf' }}>{label}</span>
            </div>
            {i < pasos.length - 1 && (
              <div className="flex-1 h-px mx-1 mb-4" style={{ backgroundColor: paso > n ? '#a6bf00' : '#e8edf4' }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Página ─────────────────────────────────────────────────────────────────────
export default function NuevoReembolsoPage() {
  const router  = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [userId, setUserId]         = useState<string | null>(null)
  const [userEmail, setUserEmail]   = useState('')
  const [userNombre, setUserNombre] = useState('')
  const [contratos, setContratos]   = useState<Contrato[]>([])
  const [cargando, setCargando]     = useState(true)
  const [paso, setPaso]           = useState(1)
  const [enviando, setEnviando]   = useState(false)
  const [error, setError]         = useState<string | null>(null)

  // Paso 1 — Atención
  const [contratoId, setContratoId]     = useState('')
  const [tipoAtencion, setTipoAtencion] = useState('')
  const [benefNombre, setBenefNombre]   = useState('')
  const [benefRut, setBenefRut]         = useState('')
  const [rutError, setRutError]         = useState('')
  const [fechaAtencion, setFechaAtencion] = useState('')

  // Paso 2 — Montos
  const [montoTotal, setMontoTotal]     = useState('')
  const [montoBonif, setMontoBonif]     = useState('')

  // Paso 3 — Documentos
  const [archivos, setArchivos] = useState<Archivo[]>([])

  // Paso 4 — Cuenta
  const [banco, setBanco]         = useState('')
  const [tipoCuenta, setTipoCuenta] = useState('')
  const [numCuenta, setNumCuenta] = useState('')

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
        .eq('user_id', user.id).eq('estado', 'vigente')
      setContratos((data as unknown as Contrato[]) ?? [])
      if (data?.length === 1) setContratoId(data[0].id)
      setCargando(false)
    }
    init()
  }, [router])

  useEffect(() => {
    return () => archivos.forEach(a => { if (a.preview) URL.revokeObjectURL(a.preview) })
  }, [archivos])

  function handleRut(v: string) {
    const f = formatRut(v); setBenefRut(f)
    if (f.length > 3) setRutError(validateRut(f) ? '' : 'RUT inválido')
    else setRutError('')
  }

  function agregarArchivos(files: FileList | null, tipoDoc: string) {
    if (!files) return
    const nuevos: Archivo[] = []
    for (const file of Array.from(files)) {
      if (archivos.length + nuevos.length >= MAX_ARCHIVOS) { setError(`Máximo ${MAX_ARCHIVOS} archivos`); break }
      if (file.size > MAX_BYTES) { setError(`${file.name} supera 5 MB`); continue }
      const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : null
      nuevos.push({ file, preview, tipoDoc })
    }
    setArchivos(p => [...p, ...nuevos])
  }

  function quitarArchivo(i: number) {
    setArchivos(p => { const a = [...p]; if (a[i].preview) URL.revokeObjectURL(a[i].preview!); a.splice(i, 1); return a })
  }

  // Validaciones por paso
  function validarPaso(): boolean {
    setError(null)
    if (paso === 1) {
      if (!contratoId)     { setError('Selecciona una póliza'); return false }
      if (!tipoAtencion)   { setError('Selecciona el tipo de atención'); return false }
      if (!benefNombre.trim()) { setError('Ingresa el nombre del beneficiario'); return false }
      if (!validateRut(benefRut)) { setError('RUT del beneficiario inválido'); return false }
      if (!fechaAtencion)  { setError('Ingresa la fecha de atención'); return false }
    }
    if (paso === 2) {
      const t = parseFloat(montoTotal), b = parseFloat(montoBonif || '0')
      if (!montoTotal || isNaN(t) || t <= 0) { setError('Ingresa el monto total de la prestación'); return false }
      if (isNaN(b) || b < 0) { setError('Monto bonificado inválido'); return false }
      if (b > t) { setError('El monto bonificado no puede superar el total'); return false }
    }
    if (paso === 3) {
      const tieneRequeridos = ['bono_isapre', 'boleta'].every(req =>
        archivos.some(a => a.tipoDoc === req) ||
        archivos.some(a => a.tipoDoc === 'bono_fonasa' && req === 'bono_isapre')
      )
      if (archivos.length === 0) { setError('Sube al menos el bono y la boleta'); return false }
    }
    return true
  }

  function siguiente() { if (validarPaso()) setPaso(p => p + 1) }
  function anterior()  { setError(null); setPaso(p => p - 1) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validarPaso()) return
    setEnviando(true); setError(null)
    const supabase = createClient()
    try {
      const montoSolicitado = parseFloat(montoTotal) - parseFloat(montoBonif || '0')
      const { data: rem, error: errRem } = await supabase
        .from('reembolsos')
        .insert({
          contrato_id: contratoId, user_id: userId,
          tipo_atencion: tipoAtencion,
          beneficiario_nombre: benefNombre.trim(),
          beneficiario_rut: benefRut,
          fecha_atencion: fechaAtencion,
          monto_total_pesos: parseFloat(montoTotal),
          monto_bonificado_isapre_fonasa: parseFloat(montoBonif || '0'),
          monto_solicitado_reembolso: montoSolicitado,
          banco: banco || null, tipo_cuenta: tipoCuenta || null,
          numero_cuenta_bancaria: numCuenta || null,
        })
        .select('id').single()

      if (errRem || !rem) throw new Error(errRem?.message ?? 'Error al crear el reembolso')

      for (const { file, tipoDoc } of archivos) {
        const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const path = `${userId}/${rem.id}/${Date.now()}_${safe}`
        const { error: errUp } = await supabase.storage.from('documentos-reembolsos').upload(path, file, { contentType: file.type })
        if (errUp) { console.warn('Error archivo:', errUp.message); continue }
        await supabase.from('documentos_reembolso').insert({
          reembolso_id: rem.id, nombre_archivo: file.name,
          url_archivo: path, tipo_documento: tipoDoc,
          tamanio_bytes: file.size,
        })
      }
      // Notificación al usuario
      await supabase.from('notificaciones').insert({
        user_id: userId,
        tipo:    'reembolso_actualizado',
        titulo:  'Solicitud de reembolso ingresada',
        mensaje: 'Recibirás tu reembolso en 5 días hábiles si es ambulatorio o 7 si es hospitalario.',
        metadata: { url: '/portal/reembolsos' },
      })

      // Email de confirmación (best-effort, no bloquea el flujo)
      if (userEmail) {
        const montoSolicitado = parseFloat(montoTotal) - parseFloat(montoBonif || '0')
        const fecha = new Date().toLocaleDateString('es-CL', { day: '2-digit', month: 'long', year: 'numeric' })
        enviarEmail(
          userEmail,
          'Solicitud de reembolso recibida — Seguros CLC',
          emailConfirmacionReembolso({
            nombre:          userNombre || 'Asegurado',
            numeroSolicitud: rem.id.slice(0, 8).toUpperCase(),
            montoUf:         montoSolicitado / 38000, // aproximación UF
            fechaSolicitud:  fecha,
          }),
        ).catch(() => { /* best-effort */ })
      }

      router.push('/portal/reembolsos?success=1')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado')
      setEnviando(false)
    }
  }

  const montoReembolso = (parseFloat(montoTotal || '0') - parseFloat(montoBonif || '0'))

  if (cargando) return (
    <div className="p-8 flex justify-center">
      <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: '#345fb9', borderTopColor: 'transparent' }} />
    </div>
  )

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
        <Link href="/portal/reembolsos" className="hover:underline">Reembolsos</Link>
        <span>›</span>
        <span className="font-medium" style={{ color: '#1b365d' }}>Nuevo Reembolso</span>
      </nav>
      <h1 className="text-2xl font-bold mb-1" style={{ color: '#1b365d' }}>Solicitar Reembolso</h1>
      <p className="text-sm text-gray-500 mb-6">Completa los datos de tu atención médica</p>
      <StepBar paso={paso} />

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* ── PASO 1 — Atención ─────────────────────────────────────────── */}
        {paso === 1 && (
          <>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>Póliza <span className="text-red-500">*</span></label>
              {contratos.length === 0
                ? <p className="text-sm text-amber-600 bg-amber-50 rounded-xl px-4 py-3">No tienes pólizas activas.</p>
                : <select value={contratoId} onChange={e => setContratoId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
                    style={{ borderColor: '#e8edf4', color: '#1b365d' }} required>
                    <option value="">Selecciona una póliza</option>
                    {contratos.map(c => (
                      <option key={c.id} value={c.id}>{c.cotizacion?.producto?.nombre ?? 'Seguro'} · Póliza {c.numero_poliza}</option>
                    ))}
                  </select>
              }
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1b365d' }}>Tipo de atención <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TIPOS_ATENCION.map(({ value, label, desc }) => (
                  <button type="button" key={value} onClick={() => setTipoAtencion(value)}
                    className="text-left px-3 py-2.5 rounded-xl border-2 transition-all"
                    style={tipoAtencion === value ? { borderColor: '#345fb9', backgroundColor: '#eff4fb' } : { borderColor: '#e8edf4' }}>
                    <p className="text-sm font-semibold" style={{ color: '#1b365d' }}>{label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>Nombre beneficiario <span className="text-red-500">*</span></label>
                <input type="text" value={benefNombre} onChange={e => setBenefNombre(e.target.value)}
                  placeholder="María González"
                  className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
                  style={{ borderColor: '#e8edf4', color: '#1b365d' }} />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>RUT beneficiario <span className="text-red-500">*</span></label>
                <input type="text" value={benefRut} onChange={e => handleRut(e.target.value)}
                  placeholder="12.345.678-9" maxLength={12}
                  className={`w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2 ${rutError ? 'border-red-300' : ''}`}
                  style={{ borderColor: rutError ? '#fca5a5' : '#e8edf4', color: '#1b365d' }} />
                {rutError && <p className="text-xs text-red-500 mt-1">{rutError}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>Fecha de la atención <span className="text-red-500">*</span></label>
              <input type="date" value={fechaAtencion} onChange={e => setFechaAtencion(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
                style={{ borderColor: '#e8edf4', color: '#1b365d' }} />
            </div>
          </>
        )}

        {/* ── PASO 2 — Montos ───────────────────────────────────────────── */}
        {paso === 2 && (
          <>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>Monto total de la prestación ($) <span className="text-red-500">*</span></label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">$</span>
                <input type="number" value={montoTotal} onChange={e => setMontoTotal(e.target.value)}
                  placeholder="0" min="1" step="1"
                  className="w-full pl-8 pr-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
                  style={{ borderColor: '#e8edf4', color: '#1b365d' }} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>Monto bonificado por Isapre/Fonasa ($)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">$</span>
                <input type="number" value={montoBonif} onChange={e => setMontoBonif(e.target.value)}
                  placeholder="0" min="0" step="1"
                  className="w-full pl-8 pr-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
                  style={{ borderColor: '#e8edf4', color: '#1b365d' }} />
              </div>
            </div>

            {/* Cálculo automático */}
            {montoTotal && (
              <div className="rounded-xl p-4 border-2" style={{ borderColor: '#a6bf00', backgroundColor: '#f7fbea' }}>
                <p className="text-xs text-gray-500 mb-0.5">Monto a reembolsar</p>
                <p className="text-2xl font-bold" style={{ color: '#1b365d' }}>
                  {formatPesos(Math.max(0, montoReembolso))}
                </p>
                <p className="text-xs text-gray-400 mt-1">Total − Bonificación Isapre/Fonasa</p>
              </div>
            )}

            <div className="flex items-start gap-2 text-xs rounded-xl px-4 py-3" style={{ backgroundColor: '#e8edf4', color: '#5a6e8a' }}>
              <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
              </svg>
              Recuerda que aplica el deducible de tu póliza. El monto final aprobado puede ser menor.
            </div>
          </>
        )}

        {/* ── PASO 3 — Documentos ──────────────────────────────────────── */}
        {paso === 3 && (
          <>
            <p className="text-sm text-gray-500">Sube los documentos de tu atención. El <strong>bono</strong> y la <strong>boleta</strong> son obligatorios.</p>
            <div className="space-y-2">
              {TIPOS_DOC.map(({ value, label, required }) => {
                const tieneEste = archivos.filter(a => a.tipoDoc === value)
                return (
                  <div key={value} className="border rounded-xl p-3" style={{ borderColor: '#e8edf4' }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium" style={{ color: '#1b365d' }}>
                        {label} {required && <span className="text-red-400 text-xs">*requerido</span>}
                      </span>
                      <button type="button" onClick={() => {
                          if (fileRef.current) {
                            fileRef.current.dataset.tipo = value
                            fileRef.current.click()
                          }
                        }}
                        disabled={archivos.length >= MAX_ARCHIVOS}
                        className="text-xs px-3 py-1 rounded-lg border transition-colors hover:bg-blue-50 disabled:opacity-40"
                        style={{ color: '#345fb9', borderColor: '#345fb9' }}>
                        + Adjuntar
                      </button>
                    </div>
                    {tieneEste.length > 0 && tieneEste.map((a, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                        {a.preview
                          // eslint-disable-next-line @next/next/no-img-element
                          ? <img src={a.preview} alt="" className="w-8 h-8 rounded object-cover" />
                          : <div className="w-8 h-8 rounded flex items-center justify-center" style={{ backgroundColor: '#e8edf4' }}>
                              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                              </svg>
                            </div>
                        }
                        <span className="flex-1 truncate">{a.file.name}</span>
                        <button type="button" onClick={() => quitarArchivo(archivos.indexOf(a))} className="text-red-400 hover:text-red-600">✕</button>
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
            <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.pdf" multiple className="hidden"
              onChange={e => {
                const tipo = fileRef.current?.dataset.tipo ?? 'otro'
                agregarArchivos(e.target.files, tipo)
                if (fileRef.current) fileRef.current.value = ''
              }}
            />
          </>
        )}

        {/* ── PASO 4 — Cuenta bancaria ──────────────────────────────────── */}
        {paso === 4 && (
          <>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>Banco</label>
              <select value={banco} onChange={e => setBanco(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
                style={{ borderColor: '#e8edf4', color: '#1b365d' }}>
                <option value="">Selecciona un banco</option>
                {BANCOS_CHILE.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1b365d' }}>Tipo de cuenta</label>
              <div className="grid grid-cols-3 gap-2">
                {TIPOS_CUENTA.map(({ value, label }) => (
                  <button type="button" key={value} onClick={() => setTipoCuenta(value)}
                    className="text-center py-2.5 rounded-xl border-2 text-sm font-medium transition-all"
                    style={tipoCuenta === value ? { borderColor: '#345fb9', backgroundColor: '#eff4fb', color: '#345fb9' } : { borderColor: '#e8edf4', color: '#5a6e8a' }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#1b365d' }}>Número de cuenta</label>
              <input type="text" value={numCuenta} onChange={e => setNumCuenta(e.target.value)}
                placeholder="00000000000"
                className="w-full px-4 py-3 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2"
                style={{ borderColor: '#e8edf4', color: '#1b365d' }} />
            </div>

            <div className="flex items-start gap-2 text-xs rounded-xl px-4 py-3" style={{ backgroundColor: '#e8edf4', color: '#5a6e8a' }}>
              <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
              </svg>
              El reembolso se depositará en esta cuenta en{' '}
              <strong>&nbsp;{tipoAtencion === 'hospitalario' ? '7' : '5'} días hábiles&nbsp;</strong>
              una vez aprobado.
            </div>
          </>
        )}

        {/* Error */}
        {error && (
          <div className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3 border border-red-100">{error}</div>
        )}

        {/* Navegación */}
        <div className="flex gap-3 pt-2">
          {paso > 1 && (
            <button type="button" onClick={anterior}
              className="px-5 py-3 rounded-xl font-medium text-sm border transition-colors hover:bg-gray-50"
              style={{ color: '#5a6e8a', borderColor: '#e8edf4' }}>
              ← Anterior
            </button>
          )}
          {paso < 4 ? (
            <button type="button" onClick={siguiente} disabled={contratos.length === 0}
              className="flex-1 py-3 rounded-xl font-semibold text-white text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
              style={{ backgroundColor: '#345fb9' }}>
              Siguiente →
            </button>
          ) : (
            <button type="submit" disabled={enviando}
              className="flex-1 py-3 rounded-xl font-semibold text-white text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
              style={{ backgroundColor: '#a6bf00' }}>
              {enviando ? 'Enviando...' : 'Enviar Solicitud'}
            </button>
          )}
          {paso === 1 && (
            <Link href="/portal/reembolsos"
              className="px-5 py-3 rounded-xl font-medium text-sm border transition-colors hover:bg-gray-50"
              style={{ color: '#5a6e8a', borderColor: '#e8edf4' }}>
              Cancelar
            </Link>
          )}
        </div>
      </form>
    </div>
  )
}
