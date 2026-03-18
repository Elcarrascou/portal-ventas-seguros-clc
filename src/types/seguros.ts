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
  fecha_evento: string
  valor_prestacion_uf: number | null
  monto_aprobado: number | null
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

// ── Reembolsos, Beneficiarios y Pagos ─────────────────────────────────────────

export type TipoAtencion =
  'ambulatorio' | 'hospitalario' | 'dental' |
  'medicamentos' | 'urgencia'

export type EstadoReembolso =
  'ingresado' | 'en_revision' | 'aprobado' |
  'rechazado' | 'pagado'

export type Parentesco =
  'conyuge' | 'hijo' | 'padre' | 'madre' |
  'hermano' | 'otro'

export type TipoCuenta = 'corriente' | 'vista' | 'ahorro'

export interface Reembolso {
  id: string
  contrato_id: string
  user_id: string
  tipo_atencion: TipoAtencion
  beneficiario_nombre: string
  beneficiario_rut: string
  fecha_atencion: string
  monto_total_pesos: number
  monto_bonificado_isapre_fonasa: number
  monto_solicitado_reembolso: number
  numero_cuenta_bancaria: string | null
  banco: string | null
  tipo_cuenta: TipoCuenta | null
  estado: EstadoReembolso
  monto_aprobado: number | null
  observaciones: string | null
  created_at: string
  updated_at: string
}

export interface DocumentoReembolso {
  id: string
  reembolso_id: string
  nombre_archivo: string
  url_archivo: string
  tipo_documento: string
  tamanio_bytes: number | null
  created_at: string
}

export interface Beneficiario {
  id: string
  contrato_id: string
  user_id: string
  nombre: string
  apellido: string
  rut: string
  parentesco: Parentesco
  porcentaje: number
  activo: boolean
  created_at: string
}

export interface PagoPrima {
  id: string
  contrato_id: string
  user_id: string
  periodo: string
  monto_uf: number
  monto_pesos: number
  fecha_pago: string
  medio_pago: MedioPago
  estado: 'pagado' | 'pendiente' | 'vencido'
  created_at: string
}

// ── Back-office: Roles, Ejecutivos y configuración ────────────────────────────

export type RolNombre = 'administrador' | 'ejecutivo' | 'correccion'

export interface Rol {
  id: string
  nombre: RolNombre
  descripcion: string | null
  permisos: Record<string, boolean> | null
  created_at: string
}

export interface Ejecutivo {
  id: string
  user_id: string
  rol_id: string
  nombre: string
  apellido: string
  rut: string
  email: string
  telefono: string | null
  activo: boolean
  created_at: string
  updated_at: string
}

export interface CoberturaPlan {
  id: string
  plan_id: string
  tipo_prestacion: string
  porcentaje_cobertura: number
  tope_uf: number | null
  descripcion: string | null
  created_at: string
}

export interface UsoDeducible {
  id: string
  contrato_id: string
  user_id: string
  periodo_anual: string
  monto_consumido_uf: number
  updated_at: string
}

export interface AvisoPortal {
  id: string
  titulo: string
  contenido: string
  tipo: 'informativo' | 'alerta' | 'urgente'
  fecha_inicio: string
  fecha_fin: string
  activo: boolean
  solo_primera_vez: boolean
  created_at: string
}

export interface ParametroProducto {
  id: string
  producto_id: string
  clave: string
  valor: string
  tipo_valor: 'texto' | 'numero' | 'booleano' | 'json'
  descripcion: string | null
  updated_at: string
}

// ── Notificaciones ────────────────────────────────────────────────────────────

export type TipoNotificacion =
  'prima_proxima' | 'siniestro_actualizado' |
  'reembolso_actualizado' | 'carga_actualizada' |
  'poliza_proxima_vencer' | 'bienvenida'

export interface Notificacion {
  id: string
  user_id: string
  tipo: TipoNotificacion
  titulo: string
  mensaje: string
  leida: boolean
  metadata: Record<string, unknown> | null
  created_at: string
}
