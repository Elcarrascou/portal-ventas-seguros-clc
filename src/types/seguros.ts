// Tipos TypeScript para productos de seguros, pólizas, coberturas y cotizaciones

export type Categoria = 'catastrofico' | 'accidentes' | 'especifico'
export type SistemaSalud = 'fonasa' | 'isapre' | 'ambos'
export type EstadoCotizacion = 'pendiente' | 'contratado' | 'abandonado'
export type EstadoContrato = 'vigente' | 'suspendido' | 'terminado'
export type MedioPago = 'pac' | 'pat' | 'webpay'

export interface Producto {
  id: string
  nombre: string
  slug: string
  descripcion: string | null
  categoria: Categoria
  sistema_salud: SistemaSalud
  cobertura_maxima_uf: number | null
  deducible_uf: number | null
  edad_minima: number | null
  edad_maxima: number | null
  activo: boolean
  created_at: string
}

export interface Plan {
  id: string
  producto_id: string
  nombre: string
  descripcion: string | null
  precio_uf: number
  coberturas: string[]
  orden: number
  activo: boolean
  created_at: string
}

export interface Carga {
  tipo: 'conyuge' | 'hijo'
  edad: number
}

export interface Cotizacion {
  id: string
  producto_id: string
  plan_id: string | null
  nombre: string | null
  apellido: string | null
  rut: string | null
  email: string | null
  telefono: string | null
  fecha_nacimiento: string | null
  sistema_salud: SistemaSalud | null
  tiene_cargas: boolean
  cargas: Carga[]
  precio_total_uf: number | null
  estado: EstadoCotizacion
  created_at: string
}

export interface Contrato {
  id: string
  cotizacion_id: string
  user_id: string
  numero_poliza: string
  fecha_inicio: string
  fecha_termino: string
  prima_mensual_uf: number
  estado: EstadoContrato
  medio_pago: MedioPago
  created_at: string
}

export interface Perfil {
  id: string
  nombre: string | null
  apellido: string | null
  rut: string | null
  telefono: string | null
  fecha_nacimiento: string | null
  sistema_salud: SistemaSalud | null
  created_at: string
  updated_at: string
}

// ── Portal del Asegurado ──────────────────────────────────────────────────────

export type EstadoSiniestro = 'ingresado' | 'en_revision' | 'aprobado' | 'rechazado' | 'pagado'
export type EstadoSolicitudCarga = 'pendiente' | 'aprobada' | 'rechazada'

export interface Siniestro {
  id: string
  contrato_id: string
  user_id: string
  descripcion: string
  fecha_ocurrencia: string
  monto_reclamado_uf: number | null
  monto_aprobado_uf: number | null
  estado: EstadoSiniestro
  observaciones: string | null
  created_at: string
  updated_at: string
}

export interface DocumentoSiniestro {
  id: string
  siniestro_id: string
  user_id: string
  nombre_archivo: string
  tipo_mime: string
  storage_path: string
  created_at: string
}

export interface SolicitudCarga {
  id: string
  contrato_id: string
  user_id: string
  tipo_carga: 'conyuge' | 'hijo'
  nombre: string
  apellido: string
  rut: string
  fecha_nacimiento: string
  estado: EstadoSolicitudCarga
  observaciones: string | null
  created_at: string
}
