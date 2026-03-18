import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validar campos requeridos
    const { producto_id, nombre, apellido, rut,
            email, telefono } = body

    if (!producto_id || !nombre || !apellido ||
        !rut || !email || !telefono) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos' },
        { status: 400 }
      )
    }

    const supabase = createAdminClient()

    const { data, error } = await supabase
      .from('cotizaciones')
      .insert({
        producto_id:      body.producto_id,
        plan_id:          body.plan_id ?? null,
        nombre:           body.nombre,
        apellido:         body.apellido,
        rut:              body.rut,
        email:            body.email,
        telefono:         body.telefono,
        fecha_nacimiento: body.fecha_nacimiento ?? null,
        sistema_salud:    body.sistema_salud ?? null,
        tiene_cargas:     body.tiene_cargas ?? false,
        cargas:           body.cargas ?? [],
        precio_total_uf:  body.precio_total_uf ?? null,
        estado:           'pendiente',
      })
      .select('id')
      .single()

    if (error) {
      console.error('[api/cotizaciones] error:', error)
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ id: data.id }, { status: 201 })

  } catch (err) {
    console.error('[api/cotizaciones] excepción:', err)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
