// Plantillas de email HTML para Seguros CLC
// Todas siguen la paleta de colores del proyecto

const FOOTER = `
  <div style="margin-top:32px;padding-top:24px;border-top:1px solid #e8edf4;text-align:center;">
    <p style="margin:0 0 4px;font-size:12px;color:#9aaabf;">
      Seguros CLC S.A. — filial de Clínica Las Condes
    </p>
    <p style="margin:0 0 4px;font-size:12px;color:#9aaabf;">
      Lo Fontecilla 441, Las Condes, Santiago — Tel. 22 610 7000
    </p>
    <p style="margin:0;font-size:11px;color:#c0ccd8;">
      Entidad regulada por la
      <a href="https://www.cmfchile.cl" style="color:#345fb9;text-decoration:none;">Comisión para el Mercado Financiero (CMF)</a>
    </p>
    <p style="margin:8px 0 0;font-size:11px;color:#c0ccd8;">
      Si no reconoces este email, ignóralo. No respondas a este correo.
    </p>
  </div>
`

function wrapLayout(titulo: string, cuerpo: string): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${titulo}</title>
</head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;border:1px solid #e8edf4;overflow:hidden;max-width:100%;">
          <!-- Header -->
          <tr>
            <td style="background:#1b365d;padding:24px 32px;">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding-right:12px;">
                    <svg width="28" height="32" viewBox="0 0 32 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M16 2L2 8v10c0 9 6.5 15.4 14 17 7.5-1.6 14-8 14-17V8L16 2z" fill="#345fb9" stroke="#4a75b3" stroke-width="1.5"/>
                      <path d="M16 7L6 11.5v7c0 5.8 4.2 10 10 11 5.8-1 10-5.2 10-11v-7L16 7z" fill="#1b365d"/>
                      <path d="M10.5 18l3.5 3.5 7.5-7.5" stroke="#a6bf00" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </td>
                  <td>
                    <p style="margin:0;font-size:15px;font-weight:700;color:#ffffff;line-height:1.2;">Seguros CLC</p>
                    <p style="margin:0;font-size:11px;color:#93afd4;line-height:1.2;">Portal Asegurado</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              ${cuerpo}
              ${FOOTER}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim()
}

// ── 1. Bienvenida ─────────────────────────────────────────────────────────────

export function emailBienvenida(datos: {
  nombre: string
  email: string
}): string {
  const cuerpo = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:800;color:#1b365d;">
      ¡Bienvenido/a a Seguros CLC, ${datos.nombre}!
    </h1>
    <p style="margin:0 0 20px;font-size:14px;color:#4a5568;line-height:1.6;">
      Tu cuenta fue creada exitosamente con el correo
      <strong style="color:#1b365d;">${datos.email}</strong>.
    </p>

    <div style="background:#f0f7ff;border-radius:12px;padding:20px;margin-bottom:24px;border-left:4px solid #345fb9;">
      <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#1b365d;">
        Desde tu portal puedes:
      </p>
      <ul style="margin:0;padding-left:20px;font-size:13px;color:#4a5568;line-height:2;">
        <li>Ver y descargar tus pólizas vigentes</li>
        <li>Solicitar reembolsos de gastos médicos</li>
        <li>Reportar siniestros</li>
        <li>Revisar el estado de tus beneficiarios y cargas</li>
        <li>Agendar atención directamente en Clínica Las Condes</li>
      </ul>
    </div>

    <p style="margin:0 0 24px;font-size:13px;color:#6b7280;">
      Recuerda confirmar tu email haciendo clic en el enlace de verificación que te enviamos por separado.
    </p>

    <div style="background:#a6bf00;border-radius:50px;display:inline-block;margin-bottom:8px;">
      <a href="https://seguros.clinicalascondes.cl/login"
         style="display:inline-block;padding:12px 28px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">
        Ir a mi portal
      </a>
    </div>
  `
  return wrapLayout('Bienvenido a Seguros CLC', cuerpo)
}

// ── 2. Confirmación de reembolso ──────────────────────────────────────────────

export function emailConfirmacionReembolso(datos: {
  nombre: string
  numeroSolicitud: string
  montoUf: number
  fechaSolicitud: string
}): string {
  const cuerpo = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:800;color:#1b365d;">
      Solicitud de reembolso recibida
    </h1>
    <p style="margin:0 0 20px;font-size:14px;color:#4a5568;line-height:1.6;">
      Hola ${datos.nombre}, recibimos tu solicitud de reembolso y está siendo revisada por nuestro equipo.
    </p>

    <div style="background:#f8fafc;border-radius:12px;padding:20px;margin-bottom:24px;border:1px solid #e8edf4;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Número de solicitud</td>
          <td style="padding:6px 0;font-size:13px;font-weight:700;color:#1b365d;text-align:right;">#${datos.numeroSolicitud}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Monto solicitado</td>
          <td style="padding:6px 0;font-size:13px;font-weight:700;color:#1b365d;text-align:right;">${datos.montoUf.toFixed(2)} UF</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Fecha de solicitud</td>
          <td style="padding:6px 0;font-size:13px;font-weight:700;color:#1b365d;text-align:right;">${datos.fechaSolicitud}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Estado</td>
          <td style="padding:6px 0;text-align:right;">
            <span style="display:inline-block;background:#fef3c7;color:#92400e;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;">
              En revisión
            </span>
          </td>
        </tr>
      </table>
    </div>

    <p style="margin:0 0 12px;font-size:13px;color:#4a5568;line-height:1.6;">
      El plazo de revisión es de <strong>5 a 10 días hábiles</strong>. Te notificaremos por email cuando haya una actualización.
    </p>
    <p style="margin:0 0 24px;font-size:13px;color:#4a5568;line-height:1.6;">
      Puedes revisar el estado de tu solicitud en cualquier momento desde tu portal.
    </p>

    <div style="background:#a6bf00;border-radius:50px;display:inline-block;">
      <a href="https://seguros.clinicalascondes.cl/portal/reembolsos"
         style="display:inline-block;padding:12px 28px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">
        Ver mis reembolsos
      </a>
    </div>
  `
  return wrapLayout('Solicitud de reembolso recibida — Seguros CLC', cuerpo)
}

// ── 3. Confirmación de siniestro ──────────────────────────────────────────────

export function emailConfirmacionSiniestro(datos: {
  nombre: string
  numeroSiniestro: string
  descripcion: string
  fechaDenuncia: string
}): string {
  const cuerpo = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:800;color:#1b365d;">
      Denuncia de siniestro registrada
    </h1>
    <p style="margin:0 0 20px;font-size:14px;color:#4a5568;line-height:1.6;">
      Hola ${datos.nombre}, recibimos tu denuncia de siniestro. Nuestro equipo de liquidadores está revisando tu caso.
    </p>

    <div style="background:#f8fafc;border-radius:12px;padding:20px;margin-bottom:24px;border:1px solid #e8edf4;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Número de siniestro</td>
          <td style="padding:6px 0;font-size:13px;font-weight:700;color:#1b365d;text-align:right;">#${datos.numeroSiniestro}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Fecha de denuncia</td>
          <td style="padding:6px 0;font-size:13px;font-weight:700;color:#1b365d;text-align:right;">${datos.fechaDenuncia}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Estado</td>
          <td style="padding:6px 0;text-align:right;">
            <span style="display:inline-block;background:#fef3c7;color:#92400e;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;">
              En revisión
            </span>
          </td>
        </tr>
      </table>
      <div style="margin-top:12px;padding-top:12px;border-top:1px solid #e8edf4;">
        <p style="margin:0 0 4px;font-size:12px;color:#6b7280;">Descripción registrada:</p>
        <p style="margin:0;font-size:13px;color:#1b365d;font-style:italic;">"${datos.descripcion}"</p>
      </div>
    </div>

    <div style="background:#fff7ed;border-radius:12px;padding:16px;margin-bottom:24px;border-left:4px solid #f97316;">
      <p style="margin:0;font-size:13px;color:#7c3f00;line-height:1.6;">
        <strong>Importante:</strong> Un liquidador se pondrá en contacto contigo en un plazo máximo de
        <strong>2 días hábiles</strong> para coordinar la revisión de documentos adicionales si fuera necesario.
      </p>
    </div>

    <div style="background:#a6bf00;border-radius:50px;display:inline-block;">
      <a href="https://seguros.clinicalascondes.cl/portal/siniestros"
         style="display:inline-block;padding:12px 28px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">
        Ver mis siniestros
      </a>
    </div>
  `
  return wrapLayout('Denuncia de siniestro registrada — Seguros CLC', cuerpo)
}

// ── 4. Actualización de estado ────────────────────────────────────────────────

export function emailActualizacionEstado(datos: {
  nombre: string
  tipoSolicitud: 'reembolso' | 'siniestro'
  numeroSolicitud: string
  estadoAnterior: string
  estadoNuevo: string
  comentario?: string
}): string {
  const titulo = datos.tipoSolicitud === 'reembolso'
    ? 'Actualización de tu reembolso'
    : 'Actualización de tu siniestro'

  const urlPortal = datos.tipoSolicitud === 'reembolso'
    ? 'https://seguros.clinicalascondes.cl/portal/reembolsos'
    : 'https://seguros.clinicalascondes.cl/portal/siniestros'

  const estadoColor: Record<string, string> = {
    aprobado:  '#dcfce7',
    rechazado: '#fee2e2',
    pagado:    '#dcfce7',
    cerrado:   '#f3f4f6',
  }
  const estadoTextoColor: Record<string, string> = {
    aprobado:  '#166534',
    rechazado: '#991b1b',
    pagado:    '#166534',
    cerrado:   '#374151',
  }

  const bg    = estadoColor[datos.estadoNuevo]    ?? '#fef3c7'
  const color = estadoTextoColor[datos.estadoNuevo] ?? '#92400e'

  const cuerpo = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:800;color:#1b365d;">
      ${titulo}
    </h1>
    <p style="margin:0 0 20px;font-size:14px;color:#4a5568;line-height:1.6;">
      Hola ${datos.nombre}, hubo un cambio en el estado de tu solicitud #${datos.numeroSolicitud}.
    </p>

    <div style="background:#f8fafc;border-radius:12px;padding:20px;margin-bottom:24px;border:1px solid #e8edf4;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Número</td>
          <td style="padding:6px 0;font-size:13px;font-weight:700;color:#1b365d;text-align:right;">#${datos.numeroSolicitud}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Estado anterior</td>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;text-align:right;text-transform:capitalize;">${datos.estadoAnterior}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Estado actual</td>
          <td style="padding:6px 0;text-align:right;">
            <span style="display:inline-block;background:${bg};color:${color};font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;text-transform:capitalize;">
              ${datos.estadoNuevo}
            </span>
          </td>
        </tr>
      </table>
      ${datos.comentario ? `
      <div style="margin-top:12px;padding-top:12px;border-top:1px solid #e8edf4;">
        <p style="margin:0 0 4px;font-size:12px;color:#6b7280;">Comentario del equipo:</p>
        <p style="margin:0;font-size:13px;color:#1b365d;">${datos.comentario}</p>
      </div>
      ` : ''}
    </div>

    <div style="background:#a6bf00;border-radius:50px;display:inline-block;">
      <a href="${urlPortal}"
         style="display:inline-block;padding:12px 28px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">
        Ver detalles
      </a>
    </div>
  `
  return wrapLayout(`${titulo} — Seguros CLC`, cuerpo)
}

// ── 5. Aviso de prima próxima a vencer ────────────────────────────────────────

export function emailPrimaProxima(datos: {
  nombre: string
  nombreProducto: string
  numeroPóliza: string
  montoUf: number
  fechaVencimiento: string
}): string {
  const cuerpo = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:800;color:#1b365d;">
      Tu prima vence pronto
    </h1>
    <p style="margin:0 0 20px;font-size:14px;color:#4a5568;line-height:1.6;">
      Hola ${datos.nombre}, te recordamos que tu próxima prima está próxima a vencer.
      Mantén tu cobertura al día para no perder tu protección.
    </p>

    <div style="background:#f8fafc;border-radius:12px;padding:20px;margin-bottom:24px;border:1px solid #e8edf4;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Producto</td>
          <td style="padding:6px 0;font-size:13px;font-weight:700;color:#1b365d;text-align:right;">${datos.nombreProducto}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Número de póliza</td>
          <td style="padding:6px 0;font-size:13px;font-weight:700;color:#1b365d;text-align:right;">${datos.numeroPóliza}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Monto a pagar</td>
          <td style="padding:6px 0;font-size:13px;font-weight:700;color:#1b365d;text-align:right;">${datos.montoUf.toFixed(2)} UF</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#6b7280;">Fecha de vencimiento</td>
          <td style="padding:6px 0;text-align:right;">
            <span style="display:inline-block;background:#fee2e2;color:#991b1b;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;">
              ${datos.fechaVencimiento}
            </span>
          </td>
        </tr>
      </table>
    </div>

    <p style="margin:0 0 24px;font-size:13px;color:#4a5568;line-height:1.6;">
      Si tienes domiciliación bancaria activa, el cobro se realizará automáticamente.
      De lo contrario, realiza el pago desde tu portal antes de la fecha indicada.
    </p>

    <div style="background:#a6bf00;border-radius:50px;display:inline-block;">
      <a href="https://seguros.clinicalascondes.cl/portal/pagos"
         style="display:inline-block;padding:12px 28px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">
        Ver historial de pagos
      </a>
    </div>
  `
  return wrapLayout('Tu prima vence pronto — Seguros CLC', cuerpo)
}
