'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ProductoToggle({ id, activo }: { id: string; activo: boolean }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  async function toggle() {
    setLoading(true)
    await fetch('/api/admin/productos', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, activo: !activo }),
    })
    router.refresh()
    setLoading(false)
  }
  return (
    <button onClick={toggle} disabled={loading}
      className={`text-xs font-semibold px-2.5 py-1 rounded-full border transition-all disabled:opacity-50 ${activo ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'}`}>
      {loading ? '...' : activo ? 'Activo' : 'Inactivo'}
    </button>
  )
}
