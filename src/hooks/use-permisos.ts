'use client'
// Hook para verificar permisos según el rol del ejecutivo autenticado

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { RolNombre } from '@/types/seguros'

interface Permisos {
  rol: RolNombre | null
  esAdministrador: boolean
  esEjecutivo: boolean
  esCorreccion: boolean
  puedeEditar: boolean    // admin + correccion
  puedeVerTodo: boolean   // solo admin
  cargando: boolean
}

export function usePermisos(): Permisos {
  const [rol, setRol] = useState<RolNombre | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setCargando(false); return }

      const { data } = await supabase
        .from('ejecutivos')
        .select('activo, rol:roles(nombre)')
        .eq('user_id', user.id)
        .eq('activo', true)
        .single()

      const nombreRol = (data?.rol as unknown as { nombre: string } | null)?.nombre as RolNombre | null
      setRol(nombreRol ?? null)
      setCargando(false)
    }
    init()
  }, [])

  return {
    rol,
    cargando,
    esAdministrador: rol === 'administrador',
    esEjecutivo:     rol === 'ejecutivo',
    esCorreccion:    rol === 'correccion',
    puedeEditar:     rol === 'administrador' || rol === 'correccion',
    puedeVerTodo:    rol === 'administrador',
  }
}
