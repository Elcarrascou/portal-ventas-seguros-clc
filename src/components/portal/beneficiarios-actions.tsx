'use client'
// Botones de acción (eliminar) para la tabla de beneficiarios

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function BeneficiarioActions({ id }: { id: string }) {
  const router = useRouter()
  const [confirm, setConfirm] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    setLoading(true)
    const supabase = createClient()
    await supabase.from('beneficiarios').delete().eq('id', id)
    router.refresh()
    setLoading(false)
    setConfirm(false)
  }

  if (confirm) return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-red-600 font-medium">¿Confirmar?</span>
      <button onClick={handleDelete} disabled={loading}
        className="text-xs font-semibold text-red-600 hover:text-red-800 disabled:opacity-50">
        {loading ? '...' : 'Sí, eliminar'}
      </button>
      <button onClick={() => setConfirm(false)} className="text-xs text-gray-400 hover:text-gray-600">No</button>
    </div>
  )

  return (
    <button onClick={() => setConfirm(true)}
      className="text-xs font-medium text-red-400 hover:text-red-600 transition-colors">
      Eliminar
    </button>
  )
}
