// Certificado anual de pagos de prima — HTML auto-print
// GET /api/certificados/pagos?anio=2024

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { formatPesos } from '@/constants/uf'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const anio = searchParams.get('anio')

  if (!anio || !/^\d{4}$/.test(anio)) {
    return new Response('Año inválido', { status: 400 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Datos del titular
  const { data: perfil } = await supabase
    .from('perfiles')
    .select('nombre, apellido, rut')
    .eq('id', user.id)
    .maybeSingle()

  // Pagos del año indicado
  const { data: pagos } = await supabase
    .from('pagos_prima')
    .select(`
      id, periodo, monto_uf, monto_pesos, estado, fecha_pago, metodo_pago,
      contrato:contratos(numero_poliza, cotizacion:cotizaciones(producto:productos(nombre)))
    `)
    .eq('user_id', user.id)
    .like('periodo', `${anio}-%`)
    .order('periodo', { ascending: true })

  type PagoRaw = {
    id: string
    periodo: string
    monto_uf: number
    monto_pesos: number
    estado: string
    fecha_pago: string | null
    metodo_pago: string | null
    contrato: { numero_poliza: string; cotizacion: { producto: { nombre: string } } | null } | null
  }

  const lista = (pagos ?? []) as unknown as PagoRaw[]

  if (lista.length === 0) {
    return new Response('No hay pagos registrados para ese año', { status: 404 })
  }

  const titular = perfil
    ? `${perfil.nombre ?? ''} ${perfil.apellido ?? ''}`.trim()
    : user.email ?? 'Asegurado'

  const totalUF    = lista.reduce((s, p) => s + p.monto_uf, 0)
  const totalPesos = lista.reduce((s, p) => s + p.monto_pesos, 0)
  const pagados    = lista.filter((p) => p.estado === 'pagado').length

  const fechaEmision = new Date().toLocaleDateString('es-CL', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
  const horaEmision = new Date().toLocaleTimeString('es-CL', {
    hour: '2-digit', minute: '2-digit',
  })

  const MESES: Record<string, string> = {
    '01': 'Enero', '02': 'Febrero', '03': 'Marzo', '04': 'Abril',
    '05': 'Mayo',  '06': 'Junio',   '07': 'Julio', '08': 'Agosto',
    '09': 'Septiembre', '10': 'Octubre', '11': 'Noviembre', '12': 'Diciembre',
  }
  const METODO: Record<string, string> = {
    webpay: 'WebPay', transferencia: 'Transferencia', debito_automatico: 'Débito Auto.',
  }
  const ESTADO: Record<string, string> = {
    pagado: 'Pagado', pendiente: 'Pendiente', vencido: 'Vencido', anulado: 'Anulado',
  }

  function fmtFecha(d: string) {
    return new Date(d + 'T00:00:00').toLocaleDateString('es-CL', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    })
  }

  const filas = lista.map((p) => {
    const [, mes] = p.periodo.split('-')
    const esPagado = p.estado === 'pagado'
    return `
      <tr>
        <td>${MESES[mes] ?? mes}</td>
        <td>${p.contrato?.cotizacion?.producto?.nombre ?? '—'}</td>
        <td>${p.contrato?.numero_poliza ?? '—'}</td>
        <td class="num">${p.monto_uf.toFixed(2)} UF</td>
        <td class="num">${formatPesos(p.monto_pesos)}</td>
        <td>${p.fecha_pago ? fmtFecha(p.fecha_pago) : '—'}</td>
        <td>${METODO[p.metodo_pago ?? ''] ?? p.metodo_pago ?? '—'}</td>
        <td>
          <span class="badge ${esPagado ? 'badge-ok' : 'badge-warn'}">
            ${ESTADO[p.estado] ?? p.estado}
          </span>
        </td>
      </tr>
    `
  }).join('')

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Certificado de Pagos ${anio} — Seguros CLC</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      color: #1b365d;
      background: #fff;
      padding: 40px;
      max-width: 900px;
      margin: 0 auto;
      font-size: 13px;
    }
    .header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding-bottom: 20px;
      border-bottom: 3px solid #1b365d;
      margin-bottom: 28px;
    }
    .logo-wrap { display: flex; align-items: center; gap: 12px; }
    .logo-text strong { display: block; font-size: 17px; font-weight: 700; }
    .logo-text span { font-size: 11px; color: #345fb9; }
    .titulo-cert { font-size: 20px; font-weight: 700; color: #1b365d; }
    .subtitulo { font-size: 12px; color: #888; margin-top: 3px; }

    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 16px;
      background: #f8faff;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
    }
    .info-item label { display: block; font-size: 10px; color: #999; margin-bottom: 3px; text-transform: uppercase; letter-spacing: 0.04em; }
    .info-item p { font-size: 13px; font-weight: 600; color: #1b365d; }

    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    thead tr { background: #1b365d; }
    thead th {
      text-align: left;
      color: #fff;
      font-size: 11px;
      font-weight: 600;
      padding: 9px 10px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    tbody tr { border-bottom: 1px solid #f1f5f9; }
    tbody tr:nth-child(even) { background: #f8faff; }
    tbody td { padding: 8px 10px; font-size: 12px; color: #1b365d; }
    .num { text-align: right; font-weight: 600; }

    .badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 10px;
    }
    .badge-ok   { background: #dcfce7; color: #15803d; }
    .badge-warn { background: #fef3c7; color: #92400e; }

    .totales {
      background: #1b365d;
      border-radius: 10px;
      padding: 16px 20px;
      margin-bottom: 28px;
      display: flex;
      justify-content: flex-end;
      gap: 40px;
    }
    .totales .t-item label { font-size: 10px; color: rgba(255,255,255,0.6); display: block; margin-bottom: 2px; }
    .totales .t-item p { font-size: 16px; font-weight: 700; color: #fff; }
    .totales .t-item.accent p { color: #a6bf00; }

    .footer {
      border-top: 1px solid #e5e7eb;
      padding-top: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .footer-text { font-size: 10px; color: #aaa; max-width: 420px; line-height: 1.6; }
    .firma-box { text-align: center; }
    .firma-line { width: 160px; border-top: 1px solid #1b365d; margin: 0 auto 4px; }
    .firma-label { font-size: 10px; color: #666; }

    .print-btn {
      display: inline-block;
      background: #a6bf00;
      color: #fff;
      border: none;
      padding: 10px 24px;
      border-radius: 20px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      margin-bottom: 24px;
    }

    @media print {
      body { padding: 20px; }
      .print-btn { display: none !important; }
      table { font-size: 11px; }
    }
  </style>
</head>
<body>

  <button class="print-btn" onclick="window.print()">Imprimir / Guardar PDF</button>

  <div class="header">
    <div class="logo-wrap">
      <svg width="40" height="46" viewBox="0 0 32 36" fill="none">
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
      <div class="titulo-cert">Certificado de Pagos Anuales</div>
      <div class="subtitulo">Período ${anio} · Emitido el ${fechaEmision} a las ${horaEmision}</div>
    </div>
  </div>

  <div class="info-grid">
    <div class="info-item">
      <label>Titular</label>
      <p>${titular}</p>
    </div>
    ${perfil?.rut ? `<div class="info-item"><label>RUT</label><p>${perfil.rut}</p></div>` : ''}
    <div class="info-item">
      <label>Período</label>
      <p>${anio}</p>
    </div>
    <div class="info-item">
      <label>Pagos registrados</label>
      <p>${pagados} de ${lista.length} pagados</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Mes</th>
        <th>Seguro</th>
        <th>Póliza</th>
        <th>Monto UF</th>
        <th>Monto $</th>
        <th>Fecha pago</th>
        <th>Método</th>
        <th>Estado</th>
      </tr>
    </thead>
    <tbody>
      ${filas}
    </tbody>
  </table>

  <div class="totales">
    <div class="t-item">
      <label>Total pagado (pesos)</label>
      <p>${formatPesos(totalPesos)}</p>
    </div>
    <div class="t-item accent">
      <label>Total pagado (UF)</label>
      <p>${totalUF.toFixed(4)} UF</p>
    </div>
  </div>

  <div class="footer">
    <div class="footer-text">
      Este certificado acredita los pagos de prima realizados durante el período ${anio}.
      Emitido en línea el ${fechaEmision} desde el Portal Asegurado de Seguros CLC S.A.,
      filial de Clínica Las Condes. Para consultas: 22 610 7000.
      Entidad regulada por la Comisión para el Mercado Financiero (CMF).
    </div>
    <div class="firma-box">
      <div class="firma-line"></div>
      <div class="firma-label">Seguros CLC S.A.</div>
    </div>
  </div>

</body>
</html>`

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}
