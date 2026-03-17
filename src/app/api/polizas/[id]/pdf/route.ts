// Route handler — genera HTML imprimible para la póliza
// El navegador permite guardar como PDF usando Ctrl+P / "Guardar como PDF"
// URL: GET /api/polizas/[id]/pdf

import { createClient } from '@/lib/supabase/server'
import { VALOR_UF_HOY, FECHA_VALOR_UF, ufAPesos, formatPesos } from '@/constants/uf'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return new Response('No autorizado', { status: 401 })
  }

  const { data: contrato } = await supabase
    .from('contratos')
    .select(`
      *,
      cotizacion:cotizaciones(
        nombre, apellido, rut, email,
        producto:productos(nombre, descripcion, cobertura_maxima_uf),
        plan:planes(nombre, coberturas, precio_uf)
      )
    `)
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!contrato) {
    return new Response('Póliza no encontrada', { status: 404 })
  }

  const c = contrato as {
    numero_poliza: string
    fecha_inicio: string
    fecha_termino: string
    prima_mensual_uf: number
    estado: string
    medio_pago: string
    cotizacion: {
      nombre: string | null
      apellido: string | null
      rut: string | null
      email: string | null
      producto: { nombre: string; descripcion: string | null; cobertura_maxima_uf: number | null }
      plan: { nombre: string; coberturas: string[]; precio_uf: number }
    } | null
  }

  function fmt(d: string) {
    return new Date(d + 'T00:00:00').toLocaleDateString('es-CL', {
      day: 'numeric', month: 'long', year: 'numeric',
    })
  }

  const coberturasHtml = (c.cotizacion?.plan?.coberturas ?? [])
    .map((cob) => `<li>${cob}</li>`)
    .join('')

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Póliza ${c.numero_poliza}</title>
  <style>
    @page { margin: 2cm; size: A4; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, Helvetica, sans-serif; color: #1b365d; font-size: 11pt; line-height: 1.5; }
    .header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 20px; border-bottom: 3px solid #1b365d; margin-bottom: 24px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand-text h1 { font-size: 16pt; font-weight: 700; color: #1b365d; }
    .brand-text p { font-size: 9pt; color: #5a6e8a; }
    .poliza-num { font-size: 9pt; color: #5a6e8a; text-align: right; }
    .poliza-num strong { font-size: 14pt; color: #1b365d; display: block; }
    h2 { font-size: 11pt; font-weight: 700; color: #1b365d; margin: 20px 0 10px; padding-bottom: 6px; border-bottom: 1px solid #e8edf4; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; }
    .field dt { font-size: 8pt; color: #9aaabf; text-transform: uppercase; letter-spacing: 0.5px; }
    .field dd { font-size: 11pt; font-weight: 600; margin-top: 2px; }
    ul.coberturas { list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    ul.coberturas li { font-size: 10pt; padding-left: 16px; position: relative; }
    ul.coberturas li::before { content: "✓"; position: absolute; left: 0; color: #a6bf00; font-weight: 700; }
    .footer { margin-top: 40px; padding-top: 12px; border-top: 1px solid #e8edf4; font-size: 8pt; color: #9aaabf; display: flex; justify-content: space-between; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 9pt; font-weight: 600; background: #dcfce7; color: #15803d; }
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      <svg width="36" height="40" viewBox="0 0 32 36" fill="none">
        <path d="M16 2L2 8v10c0 9 6.5 15.4 14 17 7.5-1.6 14-8 14-17V8L16 2z" fill="#345fb9"/>
        <path d="M16 7L6 11.5v7c0 5.8 4.2 10 10 11 5.8-1 10-5.2 10-11v-7L16 7z" fill="#1b365d"/>
        <path d="M10.5 18l3.5 3.5 7.5-7.5" stroke="#a6bf00" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <div class="brand-text">
        <h1>Seguros CLC</h1>
        <p>Filial de Clínica Las Condes</p>
      </div>
    </div>
    <div class="poliza-num">
      Póliza Nº
      <strong>${c.numero_poliza}</strong>
      <span class="badge">${c.estado.charAt(0).toUpperCase() + c.estado.slice(1)}</span>
    </div>
  </div>

  <h2>Producto Contratado</h2>
  <div class="grid">
    <div class="field"><dt>Seguro</dt><dd>${c.cotizacion?.producto?.nombre ?? '—'}</dd></div>
    <div class="field"><dt>Plan</dt><dd>${c.cotizacion?.plan?.nombre ?? '—'}</dd></div>
  </div>

  <h2>Datos del Asegurado Titular</h2>
  <div class="grid">
    <div class="field"><dt>Nombre</dt><dd>${c.cotizacion?.nombre ?? ''} ${c.cotizacion?.apellido ?? ''}</dd></div>
    <div class="field"><dt>RUT</dt><dd>${c.cotizacion?.rut ?? '—'}</dd></div>
    <div class="field"><dt>Email</dt><dd>${c.cotizacion?.email ?? '—'}</dd></div>
    <div class="field"><dt>Medio de pago</dt><dd>${(c.medio_pago ?? '').toUpperCase()}</dd></div>
  </div>

  <h2>Vigencia y Prima</h2>
  <div class="grid">
    <div class="field"><dt>Fecha inicio</dt><dd>${fmt(c.fecha_inicio)}</dd></div>
    <div class="field"><dt>Fecha término</dt><dd>${fmt(c.fecha_termino)}</dd></div>
    <div class="field"><dt>Prima mensual</dt><dd>${c.prima_mensual_uf} UF (${formatPesos(ufAPesos(c.prima_mensual_uf))})</dd></div>
    ${c.cotizacion?.producto?.cobertura_maxima_uf
      ? `<div class="field"><dt>Cobertura máxima</dt><dd>${c.cotizacion.producto.cobertura_maxima_uf.toLocaleString('es-CL')} UF</dd></div>`
      : ''}
  </div>

  ${coberturasHtml ? `
  <h2>Coberturas Incluidas</h2>
  <ul class="coberturas">${coberturasHtml}</ul>
  ` : ''}

  <div class="footer">
    <span>Seguros CLC S.A. — Filial de Clínica Las Condes S.A. — Supervisado por la CMF</span>
    <span>Valor UF: ${VALOR_UF_HOY.toLocaleString('es-CL')} · ${FECHA_VALOR_UF}</span>
  </div>

  <script>
    // Auto-abrir diálogo de impresión para guardar como PDF
    window.addEventListener('load', () => window.print())
  </script>
</body>
</html>`

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}
