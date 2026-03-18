'use client'
// Formulario para agregar un nuevo beneficiario
// URL: /portal/beneficiarios/nuevo

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { validateRut, formatRut } from '@/lib/utils/rut'

type Contrato = {
  id: string
  numero_poliza: string
  cotizacion: { producto: { nombre: string } } | null
}

type BeneficiarioExistente = {
  porcentaje: number
}

const PARENTESCO_OPCIONES = [
  { value: 'conyuge',  label: 'Cónyuge' },
  { value: 'hijo',     label: 'Hijo/a' },
  { value: 'padre',    label: 'Padre' },
  { value: 'madre',    label: 'Madre' },
  { value: 'hermano',  label: 'Hermano/a' },
  { value: 'otro',     label: 'Otro' },
]

export default function NuevoBeneficiarioPage() {
  const router = useRouter()
  const supabase = createClient()

  const [contratos, setContratos]         = useState<Contrato[]>([])
  const [pctUsado, setPctUsado]           = useState(0)
  const [contratoId, setContratoId]       = useState('')
  const [nombre, setNombre]               = useState('')
  const [apellido, setApellido]           = useState('')
  const [rut, setRut]                     = useState('')
  const [rutError, setRutError]           = useState('')
  const [parentesco, setParentesco]       = useState('')
  const [porcentaje, setPorcentaje]       = useState('')
  const [error, setError]                 = useState('')
  const [loading, setLoading]             = useState(false)

  // Cargar contratos del usuario al montar
  useEffect(() => {
    async function cargarContratos() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('contratos')
        .select('id, numero_poliza, cotizacion:cotizaciones(producto:productos(nombre))')
        .eq('user_id', user.id)
        .eq('estado', 'vigente')
        .order('created_at', { ascending: false })
      setContratos((data as unknown as Contrato[]) ?? [])
      if (data && data.length === 1) {
        setContratoId((data as unknown as Contrato[])[0].id)
      }
    }
    cargarContratos()
  }, [])

  // Calcular % usado al cambiar contrato
  useEffect(() => {
    if (!contratoId) { setPctUsado(0); return }
    async function calcularPct() {
      const { data } = await supabase
        .from('beneficiarios')
        .select('porcentaje')
        .eq('contrato_id', contratoId)
        .eq('activo', true)
      const total = ((data as unknown as BeneficiarioExistente[]) ?? [])
        .reduce((s, b) => s + b.porcentaje, 0)
      setPctUsado(total)
    }
    calcularPct()
  }, [contratoId])

  function handleRutChange(v: string) {
    const formateado = formatRut(v)
    setRut(formateado)
    if (rutError) setRutError('')
  }

  function handleRutBlur() {
    if (rut && !validateRut(rut)) {
      setRutError('RUT inválido')
    } else {
      setRutError('')
    }
  }

  const pctDisponible = 100 - pctUsado
  const pctNum        = parseInt(porcentaje) || 0
  const pctFinal      = pctUsado + pctNum

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    // Validaciones
    if (!contratoId) { setError('Selecciona un contrato'); return }
    if (!nombre.trim()) { setError('Ingresa el nombre'); return }
    if (!apellido.trim()) { setError('Ingresa el apellido'); return }
    if (!validateRut(rut)) { setError('RUT inválido'); return }
    if (!parentesco) { setError('Selecciona el parentesco'); return }
    if (!porcentaje || pctNum <= 0) { setError('Ingresa un porcentaje válido'); return }
    if (pctFinal > 100) {
      setError(`El total superaría el 100%. Solo puedes asignar hasta el ${pctDisponible}%.`)
      return
    }

    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { error: dbError } = await supabase.from('beneficiarios').insert({
      contrato_id: contratoId,
      user_id:     user.id,
      nombre:      nombre.trim(),
      apellido:    apellido.trim(),
      rut:         rut.trim(),
      parentesco,
      porcentaje:  pctNum,
      activo:      true,
    })

    setLoading(false)

    if (dbError) {
      setError('Error al guardar. Intenta nuevamente.')
      return
    }

    router.push('/portal/beneficiarios?success=1')
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      {/* Cabecera */}
      <div className="flex items-center gap-3 mb-8">
        <Link
          href="/portal/beneficiarios"
          className="w-9 h-9 rounded-xl flex items-center justify-center border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1b365d' }}>Nuevo Beneficiario</h1>
          <p className="text-sm text-gray-500 mt-0.5">Designa un beneficiario para tu póliza de seguro de vida</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Contrato */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold mb-4" style={{ color: '#1b365d' }}>Póliza</h2>
          {contratos.length === 0 ? (
            <p className="text-sm text-gray-400">No tienes pólizas vigentes.</p>
          ) : (
            <div className="space-y-2">
              {contratos.map((c) => (
                <label
                  key={c.id}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    contratoId === c.id
                      ? 'border-blue-400 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="contrato"
                    value={c.id}
                    checked={contratoId === c.id}
                    onChange={() => setContratoId(c.id)}
                    className="accent-blue-600"
                  />
                  <div>
                    <p className="text-sm font-medium" style={{ color: '#1b365d' }}>
                      {(c as unknown as Contrato).cotizacion?.producto?.nombre ?? 'Seguro'}
                    </p>
                    <p className="text-xs text-gray-400">Póliza {c.numero_poliza}</p>
                  </div>
                </label>
              ))}
            </div>
          )}

          {/* Indicador % disponible */}
          {contratoId && (
            <div className="mt-4 pt-4 border-t border-gray-50">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-gray-500">Porcentaje ya asignado</span>
                <span className={`font-semibold ${pctUsado >= 100 ? 'text-red-600' : ''}`}
                  style={pctUsado < 100 ? { color: '#1b365d' } : {}}>
                  {pctUsado}% / 100%
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-1.5 rounded-full"
                  style={{
                    width: `${Math.min(pctUsado, 100)}%`,
                    backgroundColor: pctUsado >= 100 ? '#dc2626' : '#345fb9',
                  }}
                />
              </div>
              {pctDisponible > 0 ? (
                <p className="text-xs text-gray-400 mt-1">{pctDisponible}% disponible para asignar</p>
              ) : (
                <p className="text-xs text-red-500 mt-1">No hay porcentaje disponible para este contrato.</p>
              )}
            </div>
          )}
        </div>

        {/* Datos del beneficiario */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold mb-4" style={{ color: '#1b365d' }}>Datos del Beneficiario</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Nombre</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Nombre"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Apellido</label>
              <input
                type="text"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                placeholder="Apellido"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1.5">RUT</label>
              <input
                type="text"
                value={rut}
                onChange={(e) => handleRutChange(e.target.value)}
                onBlur={handleRutBlur}
                placeholder="12.345.678-9"
                className={`w-full px-3.5 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 ${
                  rutError
                    ? 'border-red-400 focus:ring-red-200'
                    : 'border-gray-200 focus:ring-blue-200 focus:border-blue-400'
                }`}
              />
              {rutError && <p className="text-xs text-red-500 mt-1">{rutError}</p>}
            </div>
          </div>
        </div>

        {/* Parentesco */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold mb-4" style={{ color: '#1b365d' }}>Parentesco</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {PARENTESCO_OPCIONES.map((op) => (
              <button
                key={op.value}
                type="button"
                onClick={() => setParentesco(op.value)}
                className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                  parentesco === op.value
                    ? 'border-blue-400 text-white'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                }`}
                style={parentesco === op.value ? { backgroundColor: '#345fb9' } : {}}
              >
                {op.label}
              </button>
            ))}
          </div>
        </div>

        {/* Porcentaje */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold mb-1" style={{ color: '#1b365d' }}>Porcentaje de Beneficio</h2>
          <p className="text-xs text-gray-400 mb-4">
            Asigna qué porcentaje del beneficio le corresponde a este beneficiario.
            {contratoId && pctDisponible > 0 && ` Máximo disponible: ${pctDisponible}%.`}
          </p>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-xs">
              <input
                type="number"
                min={1}
                max={pctDisponible > 0 ? pctDisponible : 100}
                value={porcentaje}
                onChange={(e) => setPorcentaje(e.target.value)}
                placeholder="0"
                className="w-full pl-3.5 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">%</span>
            </div>
            {contratoId && pctNum > 0 && (
              <div className="flex flex-col">
                <span className={`text-xs font-semibold ${pctFinal > 100 ? 'text-red-600' : 'text-gray-500'}`}>
                  Total: {pctFinal}%
                </span>
                {pctFinal > 100 && (
                  <span className="text-xs text-red-500">Supera el 100%</span>
                )}
              </div>
            )}
          </div>

          {/* Barra dinámica */}
          {contratoId && (
            <div className="mt-3 w-full bg-gray-100 rounded-full h-2 overflow-hidden">
              <div className="flex h-2 rounded-full overflow-hidden">
                <div
                  className="h-2 transition-all"
                  style={{ width: `${Math.min(pctUsado, 100)}%`, backgroundColor: '#345fb9' }}
                />
                {pctNum > 0 && pctFinal <= 100 && (
                  <div
                    className="h-2 transition-all"
                    style={{ width: `${Math.min(pctNum, 100 - pctUsado)}%`, backgroundColor: '#a6bf00' }}
                  />
                )}
                {pctNum > 0 && pctFinal > 100 && (
                  <div
                    className="h-2 transition-all"
                    style={{ width: `${Math.min(100 - pctUsado, 100)}%`, backgroundColor: '#dc2626' }}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Error global */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Acciones */}
        <div className="flex gap-3">
          <Link
            href="/portal/beneficiarios"
            className="flex-1 text-center px-4 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={loading || pctDisponible === 0}
            className="flex-1 px-4 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-50"
            style={{ backgroundColor: '#a6bf00' }}
          >
            {loading ? 'Guardando...' : 'Guardar Beneficiario'}
          </button>
        </div>
      </form>
    </div>
  )
}
