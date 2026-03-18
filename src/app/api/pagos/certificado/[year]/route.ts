// Certificado de pagos anuales — HTML auto-print
// URL: /api/pagos/certificado/[year]

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { formatPesos } from '@/constants/uf'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ year: string }> }
) {
  const { year } = await params
  const anio = parseInt(year)
  if (isNaN(anio) || anio < 2020 || anio > 2100) {
    return new Response('Año inválido', { status: 400 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: pagos } = await supabase
    .from('pagos_prima')
    .select(`
      id, periodo, monto_uf, monto_pesos, estado, fecha_pago, metodo_pago,
      contrato:contratos(numero_poliza, cotizacion:cotizaciones(
        nombre, apellido, rut,
        producto:productos(nombre)
      ))
    `)
    .eq('user_id', user.id)
    .like('periodo', `${anio}-%`)
    .eq('estado', 'pagado')
    .order('periodo', { ascending: true })

  if (!pagos || pagos.length === 0) {
    return new Response(`Sin pagos registrados para el año ${anio}`, { status: 404 })
  }

  type PagoRaw = {
    id: string
    periodo: string
    monto_uf: number
    monto_pesos: number
    estado: string
    fecha_pago: string | null
    metodo_pago: string | null
    contrato: {
      numero_poliza: string
      cotizacion: {
        nombre: string | null
        apellido: string | null
        rut: string | null
        producto: { nombre: string }
      } | null
    } | null
  }

  const lista = pagos as unknown as PagoRaw[]
  const primerPago = lista[0]
  const titular = primerPago.contrato?.cotizacion
    ? `${primerPago.contrato.cotizacion.nombre ?? ''} ${primerPago.contrato.cotizacion.apellido ?? ''}`.trim()
    : 'Titular'
  const rut = primerPago.contrato?.cotizacion?.rut ?? ''

  const totalUF = lista.reduce((s, p) => s + p.monto_uf, 0)
  const totalPesos = lista.reduce((s, p) => s + p.monto_pesos, 0)

  const fechaEmision = new Date().toLocaleDateString('es-CL', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  const METODO_LABEL: Record<string, string> = {
    webpay: 'WebPay', transferencia: 'Transferencia', debito_automatico: 'Débito Automático',
  }

  function fmtPeriodo(p: string) {
    const [y, m] = p.split('-')
    return new Date(parseInt(y), parseInt(m) - 1, 1)
      .toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })
  }

  function fmtFecha(d: string | null) {
    if (!d) return '—'
    return new Date(d + 'T00:00:00').toLocaleDateString('es-CL', {
      day: 'numeric', month: 'short', year: 'numeric',
    })
  }

  const filas = lista.map((p) => `
    <tr>
      <td>${fmtPeriodo(p.periodo)}</td>
      <td>${p.contrato?.cotizacion?.producto?.nombre ?? '—'}</td>
      <td>${p.contrato?.numero_poliza ?? '—'}</td>
      <td>${p.monto_uf} UF</td>
      <td>${formatPesos(p.monto_pesos)}</td>
      <td>${fmtFecha(p.fecha_pago)}</td>
      <td>${METODO_LABEL[p.metodo_pago ?? ''] ?? (p.metodo_pago ?? '—')}</td>
    </tr>
  `).join('')

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Certificado de Pagos ${anio} — Seguros CLC</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1b365d; background: #fff; padding: 40px; max-width: 900px; margin: 0 auto; }
    .header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 24px; border-bottom: 3px solid #1b365d; margin-bottom: 32px; }
    .logo-wrap { display: flex; align-items: center; gap: 12px; }
    .logo-text strong { display: block; font-size: 18px; font-weight: 700; color: #1b365d; }
    .logo-text span { font-size: 12px; color: #345fb9; }
    .titulo-cert { font-size: 22px; font-weight: 700; color: #1b365d; }
    .subtitulo { font-size: 13px; color: #888; margin-top: 4px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; background: #f8faff; border-radius: 12px; padding: 20px; margin-bottom: 28px; }
    .campo label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; color: #999; display: block; margin-bottom: 3px; }
    .campo p { font-size: 14px; font-weight: 600; color: #1b365d; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    thead th { background: #1b365d; color: #fff; padding: 10px 12px; text-align: left; font-weight: 600; font-size: 11px; }
    tbody tr:nth-child(even) { background: #f8faff; }
    tbody td { padding: 9px 12px; border-bottom: 1px solid #f0f0f0; }
    tfoot td { padding: 10px 12px; font-weight: 700; background: #e8edf4; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: flex-end; }
    .footer-text { font-size: 10px; color: #aaa; max-width: 440px; line-height: 1.5; }
    .firma-box { text-align: center; }
    .firma-line { width: 160px; border-top: 1px solid #1b365d; margin: 0 auto 4px; }
    .firma-label { font-size: 10px; color: #666; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo-wrap">
      <svg width="48" height="54" viewBox="0 0 32 36" fill="none">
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
      <div class="titulo-cert">Certificado de Pagos ${anio}</div>
      <div class="subtitulo">Emitido el ${fechaEmision}</div>
    </div>
  </div>

  <div class="info-grid">
    <div class="campo">
      <label>Titular</label>
      <p>${titular}</p>
    </div>
    ${rut ? `<div class="campo"><label>RUT</label><p>${rut}</p></div>` : ''}
    <div class="campo">
      <label>Año tributario</label>
      <p>${anio}</p>
    </div>
    <div class="campo">
      <label>Total pagado</label>
      <p>${totalUF.toFixed(4)} UF · ${formatPesos(totalPesos)}</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Período</th>
        <th>Seguro</th>
        <th>Póliza</th>
        <th>Monto UF</th>
        <th>Monto $</th>
        <th>Fecha pago</th>
        <th>Medio</th>
      </tr>
    </thead>
    <tbody>
      ${filas}
    </tbody>
    <tfoot>
      <tr>
        <td colspan="3">TOTAL</td>
        <td>${totalUF.toFixed(4)} UF</td>
        <td>${formatPesos(totalPesos)}</td>
        <td colspan="2"></td>
      </tr>
    </tfoot>
  </table>

  <div class="footer">
    <div class="footer-text">
      Este certificado acredita los pagos de prima efectuados durante el año ${anio}.
      Válido para declaración de impuestos tributarios (Art. 57 bis y seguros de vida).
      Seguros CLC S.A., filial de Clínica Las Condes. RUT: 99.301.000-6.
    </div>
    <div class="firma-box">
      <div class="firma-line"></div>
      <div class="firma-label">Seguros CLC S.A.</div>
    </div>
  </div>

  <script>
    window.addEventListener('load', function() { window.print() })
  </script>
</body>
</html>`

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}
