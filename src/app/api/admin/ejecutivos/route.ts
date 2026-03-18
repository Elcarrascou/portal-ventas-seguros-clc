// API para crear/gestionar ejecutivos con Supabase Auth Admin
// POST /api/admin/ejecutivos — crea usuario Auth + registro ejecutivo
// PATCH /api/admin/ejecutivos — actualiza ejecutivo

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  esStringValido,
  esBoolean,
  esStringOpcional,
} from '@/lib/utils/validar-body'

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

export async function POST(request: NextRequest) {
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

  const { nombre, apellido, rut, email,
          telefono, rol_id, password } = body as Record<string, unknown>

  if (!esStringValido(nombre)) {
    return NextResponse.json({ error: 'nombre es requerido' }, { status: 400 })
  }
  if (!esStringValido(apellido)) {
    return NextResponse.json({ error: 'apellido es requerido' }, { status: 400 })
  }
  if (!esStringValido(rut)) {
    return NextResponse.json({ error: 'rut es requerido' }, { status: 400 })
  }
  if (!esStringValido(email)) {
    return NextResponse.json({ error: 'email es requerido' }, { status: 400 })
  }
  if (!esStringValido(rol_id)) {
    return NextResponse.json({ error: 'rol_id es requerido' }, { status: 400 })
  }
  if (!esStringValido(password)) {
    return NextResponse.json({ error: 'password es requerido' }, { status: 400 })
  }
  if (!esStringOpcional(telefono)) {
    return NextResponse.json({ error: 'telefono debe ser string' }, { status: 400 })
  }

  try {
    const adminClient = createAdminClient()

    // 1. Crear usuario en Supabase Auth
    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email: email.toLowerCase().trim(),
      password,
      email_confirm: true,
    })

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    // 2. Insertar en tabla ejecutivos
    const supabase = await createClient()
    const { data: ejecutivo, error: ejError } = await supabase
      .from('ejecutivos')
      .insert({
        user_id:  authData.user.id,
        rol_id,
        nombre:   nombre.trim(),
        apellido: apellido.trim(),
        rut:      rut.trim(),
        email:    email.toLowerCase().trim(),
        telefono: typeof telefono === 'string' ? telefono.trim() : null,
        activo:   true,
      })
      .select('id')
      .single()

    if (ejError) {
      // Rollback: eliminar usuario Auth si falla la inserción
      await adminClient.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json({ error: ejError.message }, { status: 400 })
    }

    return NextResponse.json({ id: ejecutivo.id }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error interno' },
      { status: 500 }
    )
  }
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

  const { id, nombre, apellido,
          telefono, rol_id, activo } = body as Record<string, unknown>

  if (!esStringValido(id)) {
    return NextResponse.json(
      { error: 'id es requerido y debe ser string' },
      { status: 400 }
    )
  }
  if (nombre !== undefined && !esStringValido(nombre)) {
    return NextResponse.json({ error: 'nombre debe ser string' }, { status: 400 })
  }
  if (apellido !== undefined && !esStringValido(apellido)) {
    return NextResponse.json({ error: 'apellido debe ser string' }, { status: 400 })
  }
  if (!esStringOpcional(telefono)) {
    return NextResponse.json({ error: 'telefono debe ser string' }, { status: 400 })
  }
  if (!esStringOpcional(rol_id)) {
    return NextResponse.json({ error: 'rol_id debe ser string' }, { status: 400 })
  }
  if (activo !== undefined && !esBoolean(activo)) {
    return NextResponse.json({ error: 'activo debe ser boolean' }, { status: 400 })
  }

  // Construir objeto de actualización solo con campos presentes
  const updates: Record<string, unknown> = {}
  if (nombre !== undefined)   updates.nombre   = nombre
  if (apellido !== undefined) updates.apellido = apellido
  if (telefono !== undefined) updates.telefono = telefono
  if (rol_id !== undefined)   updates.rol_id   = rol_id
  if (activo !== undefined)   updates.activo   = activo

  const supabase = await createClient()
  const { error } = await supabase
    .from('ejecutivos')
    .update(updates)
    .eq('id', id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}
