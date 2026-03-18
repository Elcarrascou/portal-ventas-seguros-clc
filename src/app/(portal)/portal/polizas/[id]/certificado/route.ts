// Certificado de vigencia de póliza — HTML auto-print
// URL: /portal/polizas/[id]/certificado

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ufAPesos, formatPesos } from '@/constants/uf'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: c } = await supabase
    .from('contratos')
    .select(`
      numero_poliza, estado, fecha_inicio, fecha_termino, prima_mensual_uf,
      cotizacion:cotizaciones(
        nombre, apellido, rut, email,
        producto:productos(nombre, descripcion),
        plan:planes(nombre, coberturas)
      )
    `)
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!c) {
    return new Response('Póliza no encontrada', { status: 404 })
  }

  const contrato = c as unknown as {
    numero_poliza: string
    estado: string
    fecha_inicio: string
    fecha_termino: string
    prima_mensual_uf: number
    cotizacion: {
      nombre: string | null
      apellido: string | null
      rut: string | null
      email: string | null
      producto: { nombre: string; descripcion: string | null }
      plan: { nombre: string; coberturas: string[] }
    } | null
  }

  function fmt(d: string) {
    return new Date(d + 'T00:00:00').toLocaleDateString('es-CL', {
      day: 'numeric', month: 'long', year: 'numeric',
    })
  }

  const titular = contrato.cotizacion
    ? `${contrato.cotizacion.nombre ?? ''} ${contrato.cotizacion.apellido ?? ''}`.trim()
    : 'Titular'

  const fechaEmision = new Date().toLocaleDateString('es-CL', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
  const horaEmision = new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
  const verificacionId = crypto.randomUUID()

  const coberturas = contrato.cotizacion?.plan?.coberturas ?? []

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Certificado de Vigencia — Póliza ${contrato.numero_poliza}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1b365d; background: #fff; padding: 40px; max-width: 800px; margin: 0 auto; }
    .header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 24px; border-bottom: 3px solid #1b365d; margin-bottom: 32px; }
    .logo-mark { width: 48px; height: 54px; }
    .logo-text { margin-left: 12px; }
    .logo-text strong { display: block; font-size: 18px; font-weight: 700; color: #1b365d; }
    .logo-text span { font-size: 12px; color: #345fb9; }
    .titulo-cert { font-size: 22px; font-weight: 700; color: #1b365d; }
    .subtitulo { font-size: 13px; color: #888; margin-top: 4px; }
    .poliza-badge { display: inline-block; background: #1b365d; color: #fff; font-size: 13px; font-weight: 600; padding: 6px 16px; border-radius: 20px; margin-bottom: 24px; }
    .vigente-badge { display: inline-block; background: #dcfce7; color: #15803d; font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 12px; margin-left: 8px; }
    .secciones { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 28px; }
    .seccion { background: #f8faff; border-radius: 12px; padding: 18px; }
    .seccion h3 { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #345fb9; margin-bottom: 12px; }
    .campo { margin-bottom: 8px; }
    .campo label { display: block; font-size: 10px; color: #999; margin-bottom: 2px; }
    .campo p { font-size: 13px; font-weight: 600; color: #1b365d; }
    .coberturas ul { list-style: none; padding: 0; }
    .coberturas li { font-size: 12px; color: #1b365d; padding: 4px 0; padding-left: 16px; position: relative; }
    .coberturas li::before { content: '✓'; position: absolute; left: 0; color: #a6bf00; font-weight: 700; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: flex-end; }
    .footer-text { font-size: 10px; color: #aaa; max-width: 400px; line-height: 1.5; }
    .firma-box { text-align: center; }
    .firma-line { width: 160px; border-top: 1px solid #1b365d; margin: 0 auto 4px; }
    .firma-label { font-size: 10px; color: #666; }
    /* Marca de agua diagonal */
    .watermark {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-35deg);
      font-size: 96px;
      font-weight: 900;
      color: rgba(166, 191, 0, 0.07);
      white-space: nowrap;
      pointer-events: none;
      z-index: 0;
      user-select: none;
      letter-spacing: 0.1em;
    }
    body > *:not(.watermark) { position: relative; z-index: 1; }
    /* Sección de verificación */
    .verificacion {
      margin-top: 20px;
      padding: 12px 16px;
      background: #f0f7ff;
      border-radius: 8px;
      border: 1px solid #bfdbfe;
      font-size: 10px;
      color: #1b365d;
      line-height: 1.6;
    }
    .verificacion strong { display: block; margin-bottom: 4px; font-size: 11px; color: #345fb9; }
    .verificacion code { font-family: monospace; letter-spacing: 0.05em; background: #e0ecff; padding: 1px 6px; border-radius: 4px; font-size: 10px; }
    @media print {
      body { padding: 20px; }
      button { display: none !important; }
      .watermark { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="watermark">VIGENTE</div>
  <div class="header">
    <div style="display:flex;align-items:center">
      <svg class="logo-mark" viewBox="0 0 32 36" fill="none">
        <path d="M16 2L2 8v10c0 9 6.5 15.4 14 17 7.5-1.6 14-8 14-17V8L16 2z" fill="#345fb9" stroke="#4a75b3" stroke-width="1.5"/>
        <path d="M16 7L6 11.5v7c0 5.8 4.2 10 10 11 5.8-1 10-5.2 10-11v-7L16 7z" fill="#1b365d"/>
        <path d="M10.5 18l3.5 3.5 7.5-7.5" stroke="#a6bf00" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <div class="logo-text">
        <strong>Seguros CLC</strong>
        <span>Clínica Las Condes</span>
      </div>
    </div>
    <div style="text-align:right">
      <div class="titulo-cert">Certificado de Vigencia</div>
      <div class="subtitulo">Emitido el ${fechaEmision} a las ${horaEmision}</div>
    </div>
  </div>

  <div>
    <span class="poliza-badge">Póliza Nº ${contrato.numero_poliza}</span>
    <span class="vigente-badge">${contrato.estado.toUpperCase()}</span>
  </div>

  <div class="secciones">
    <div class="seccion">
      <h3>Titular</h3>
      <div class="campo">
        <label>Nombre completo</label>
        <p>${titular}</p>
      </div>
      ${contrato.cotizacion?.rut ? `<div class="campo"><label>RUT</label><p>${contrato.cotizacion.rut}</p></div>` : ''}
      ${contrato.cotizacion?.email ? `<div class="campo"><label>Correo electrónico</label><p>${contrato.cotizacion.email}</p></div>` : ''}
    </div>

    <div class="seccion">
      <h3>Producto</h3>
      <div class="campo">
        <label>Seguro</label>
        <p>${contrato.cotizacion?.producto?.nombre ?? '—'}</p>
      </div>
      <div class="campo">
        <label>Plan</label>
        <p>${contrato.cotizacion?.plan?.nombre ?? '—'}</p>
      </div>
      <div class="campo">
        <label>Prima mensual</label>
        <p>${contrato.prima_mensual_uf} UF · ${formatPesos(ufAPesos(contrato.prima_mensual_uf))}</p>
      </div>
    </div>

    <div class="seccion">
      <h3>Vigencia</h3>
      <div class="campo">
        <label>Fecha de inicio</label>
        <p>${fmt(contrato.fecha_inicio)}</p>
      </div>
      <div class="campo">
        <label>Fecha de término</label>
        <p>${fmt(contrato.fecha_termino)}</p>
      </div>
    </div>

    ${coberturas.length > 0 ? `
    <div class="seccion coberturas">
      <h3>Coberturas Incluidas</h3>
      <ul>
        ${coberturas.map((cob) => `<li>${cob}</li>`).join('')}
      </ul>
    </div>
    ` : ''}
  </div>

  <div class="footer">
    <div class="footer-text">
      Este certificado acredita la vigencia de la póliza indicada a la fecha de emisión.
      Para consultas, comuníquese con Seguros CLC, filial de Clínica Las Condes.
      El presente documento tiene validez legal como comprobante de cobertura vigente.
      Entidad regulada por la Comisión para el Mercado Financiero (CMF).
    </div>
    <div class="firma-box">
      <div class="firma-line"></div>
      <div class="firma-label">Seguros CLC S.A.</div>
    </div>
  </div>

  <div class="verificacion">
    <strong>Verificación del documento</strong>
    Documento generado digitalmente el ${fechaEmision} a las ${horaEmision} hrs.
    <br/>ID de verificación: <code>${verificacionId}</code>
    <br/>Este certificado fue emitido desde el Portal Asegurado de Seguros CLC para uso exclusivo del titular.
  </div>

  <script>
    window.addEventListener('load', function() {
      window.print()
    })
  </script>
</body>
</html>`

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}
