// PATCH /api/admin/productos — actualiza campo activo de un producto
// Requiere rol 'administrador'

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { esStringValido, esBoolean } from '@/lib/utils/validar-body'

// Verificar que el solicitante es administrador
async function verificarAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('ejecutivos')
    .select('activo, rol:roles(nombre)')
    .eq('user_id', user.id)
    .eq('activo', true)
    .single()

  const rol = (data?.rol as unknown as { nombre: string } | null)?.nombre
  if (rol !== 'administrador') return null
  return user
}

export async function PATCH(request: NextRequest) {
  const admin = await verificarAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return NextResponse.json(
      { error: 'Body inválido o malformado' },
      { status: 400 }
    )
  }

  const { id, activo } = body as Record<string, unknown>

  if (!esStringValido(id)) {
    return NextResponse.json(
      { error: 'id es requerido y debe ser string' },
      { status: 400 }
    )
  }

  if (!esBoolean(activo)) {
    return NextResponse.json(
      { error: 'activo es requerido y debe ser boolean' },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { error } = await supabase.from('productos').update({ activo }).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  return NextResponse.json({ ok: true })
}
