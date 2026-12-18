import { NormalizedConsultation, WorkerEnv } from './types';

export interface NotificationResult {
  status: 'sent' | 'failed';
  attempts: number;
}

export interface NotificationClientOptions {
  fetchImpl?: typeof fetch;
  sleepImpl?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

const DEFAULT_SLEEP = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSubjectForVariant(inquiry: NormalizedConsultation): string {
  switch (inquiry.variant) {
    case 'persona':
      return 'RAÍZ | Nueva consulta individual (Personas)';
    case 'organizacion':
      return 'RAÍZ | Nueva solicitud corporativa (Organizaciones)';
    case 'viaje':
      return 'RAÍZ | Nueva consulta sobre Viaje RAÍZ';
    case 'contacto':
      return `RAÍZ | Nuevo mensaje desde Contacto (${inquiry.inquiryType === 'organizacion' ? 'Organización' : 'Personas'})`;
    case 'claridad':
      return 'RAÍZ | Solicitud de Sesión de Claridad (40 min · US$25)';
  }
}

export function buildPrivateNotificationHtml(
  inquiry: NormalizedConsultation,
  submissionId: string
): { subject: string; htmlContent: string; textContent: string } {
  const rows: Array<[string, string]> = [
    ['ID de registro', submissionId],
    ['Formulario', inquiry.variant],
    ['Origen de página', inquiry.originPage],
    ['Fecha servidor (UTC)', inquiry.receivedAtIso],
    ['Nombre', inquiry.name],
    ['Correo electrónico', inquiry.email],
    ['Política de Privacidad aceptada', `Sí (v${inquiry.privacyPolicyVersion})`],
    ['Autorización de comunicaciones/novedades', inquiry.marketingConsent ? 'Sí (opt-in explícito)' : 'No solicitada'],
  ];

  if (inquiry.organization) {
    rows.push(['Empresa u organización', inquiry.organization]);
  }
  if (inquiry.inquiryType) {
    rows.push([
      'Tipo de consulta',
      inquiry.inquiryType === 'organizacion' ? 'Organización / Equipo' : 'Proceso Personal',
    ]);
  }
  if (inquiry.selection) {
    rows.push(['Opción seleccionada', inquiry.selection]);
  }
  if (inquiry.whatsapp) {
    rows.push(['WhatsApp', inquiry.whatsapp]);
  }
  if (inquiry.clarityAnswers) {
    rows.push(['1. Qué te gustaría trabajar', inquiry.clarityAnswers.focusArea]);
    rows.push(['2. Momento respecto al cambio', inquiry.clarityAnswers.changeStage]);
    rows.push(['3. Cuándo le gustaría comenzar', inquiry.clarityAnswers.startTimeline]);
    rows.push(['4. Rango de inversión Viaje RAÍZ', inquiry.clarityAnswers.viajeInvestmentRange]);
  }
  if (inquiry.notes) {
    rows.push(['Mensaje / Notas', inquiry.notes]);
  }

  const utmSummary = Object.entries(inquiry.utms)
    .filter(([, val]) => Boolean(val))
    .map(([k, val]) => `${k}=${val}`)
    .join(', ');
  if (utmSummary) {
    rows.push(['Atribución UTM', utmSummary]);
  }

  const tableRowsHtml = rows
    .map(
      ([label, value]) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e5dfd2;font-weight:600;color:#363D28;width:220px;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5dfd2;color:#222918;white-space:pre-wrap;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join('');

  const htmlContent = `
    <div style="font-family:Arial,sans-serif;background:#F2EBDD;padding:24px;color:#222918;">
      <div style="max-width:680px;margin:0 auto;background:#FAF7F2;border:1px solid #d9d1c2;border-radius:14px;overflow:hidden;">
        <div style="background:#363D28;color:#F2EBDD;padding:18px 24px;">
          <h2 style="margin:0;font-size:18px;">${escapeHtml(getSubjectForVariant(inquiry))}</h2>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tbody>${tableRowsHtml}</tbody>
        </table>
      </div>
    </div>
  `.trim();

  const textContent = rows.map(([label, value]) => `${label}: ${value}`).join('\n');

  return {
    subject: getSubjectForVariant(inquiry),
    htmlContent,
    textContent,
  };
}

/**
 * Envía el expediente completo de la consulta exclusivamente al buzón privado de Anatolia
 * mediante la API transaccional de Brevo (con Reply-To al correo de la visitante).
 */
export async function sendPrivateInquiryNotification(
  inquiry: NormalizedConsultation,
  submissionId: string,
  env: WorkerEnv,
  options: NotificationClientOptions = {}
): Promise<NotificationResult> {
  const apiKey = env.BREVO_API_KEY?.trim();
  const toEmail = env.COMMERCIAL_TO_EMAIL?.trim() || 'raiz@anatoliazapata.com';
  const fromEmail = env.NOTIFICATION_FROM_EMAIL?.trim() || toEmail;
  const fromName = env.NOTIFICATION_FROM_NAME?.trim() || 'RAÍZ · Formularios Web';

  if (!apiKey) {
    return { status: 'failed', attempts: 0 };
  }

  const fetchImpl = options.fetchImpl || fetch;
  const sleepImpl = options.sleepImpl || DEFAULT_SLEEP;
  const timeoutMs = options.timeoutMs ?? 8000;
  const { subject, htmlContent, textContent } = buildPrivateNotificationHtml(inquiry, submissionId);

  let attempt = 0;
  const maxRetries = 2;

  while (true) {
    attempt += 1;
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchImpl('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: fromName, email: fromEmail },
          to: [{ email: toEmail, name: 'Anatolia Zapata · RAÍZ' }],
          replyTo: { email: inquiry.email, name: inquiry.name },
          subject,
          htmlContent,
          textContent,
          tags: ['raiz-web', `variant-${inquiry.variant}`],
        }),
        signal: controller.signal,
      });

      if (response.ok) {
        return { status: 'sent', attempts: attempt };
      }

      if ((response.status === 429 || response.status >= 500) && attempt <= maxRetries) {
        await sleepImpl(attempt * 250);
        continue;
      }

      return { status: 'failed', attempts: attempt };
    } catch {
      if (attempt <= maxRetries) {
        await sleepImpl(attempt * 250);
        continue;
      }
      return { status: 'failed', attempts: attempt };
    } finally {
      clearTimeout(timerId);
    }
  }
}
