/**
 * Configuración centralizada de envío de formularios vía FormSubmit.co
 * con timeout controlado y canales alternativos directos.
 * RAÍZ · Anatolia Zapata
 */

export const FORMSUBMIT_CONFIG = {
  recipientEmail: 'raizanatolia@gmail.com',
  whatsappNumber: '51940497864',
  endpoint: 'https://formsubmit.co/ajax/raizanatolia@gmail.com',
  timeoutMs: 10000,
  subjects: {
    persona: 'RAÍZ | Nueva consulta personal',
    organizacion: 'RAÍZ | Nueva solicitud de organización',
    contacto: 'RAÍZ | Nueva consulta de contacto',
  },
  template: 'table',
  captcha: 'false',
  honeypotField: '_honey',
  privacyNotice: 'Utilizaremos la información que nos compartas únicamente para atender tu consulta.',
} as const;

export type FormVariant = keyof typeof FORMSUBMIT_CONFIG.subjects;

export interface FormSubmitResult {
  ok: boolean;
  activationPending?: boolean;
  timedOut?: boolean;
  message?: string;
}

export async function submitToFormSubmit(
  payload: Record<string, string>,
  timeoutMs: number = FORMSUBMIT_CONFIG.timeoutMs
): Promise<FormSubmitResult> {
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(FORMSUBMIT_CONFIG.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if (response.ok && (data?.success === 'true' || data?.success === true)) {
      return { ok: true };
    }

    if (
      data &&
      typeof data.message === 'string' &&
      (data.message.toLowerCase().includes('activate') ||
        data.message.toLowerCase().includes('activar') ||
        data.message.toLowerCase().includes('confirm'))
    ) {
      return { ok: false, activationPending: true, message: data.message };
    }

    return {
      ok: false,
      message:
        (data && typeof data.message === 'string' && data.message) ||
        'El servidor de formularios no pudo procesar el envío en este momento.',
    };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      timedOut: isAbort,
      message: isAbort
        ? 'El servidor de correos tardó demasiado en responder y cancelamos la espera para no bloquearte.'
        : 'No pudimos conectar con el servidor de correos en este momento.',
    };
  } finally {
    window.clearTimeout(timerId);
  }
}

export function buildMailtoFallbackUrl(subject: string, lines: Array<[string, string]>): string {
  const body = lines
    .filter(([, value]) => value.trim().length > 0)
    .map(([label, value]) => `${label}: ${value.trim()}`)
    .join('\n');
  return `mailto:${FORMSUBMIT_CONFIG.recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildWhatsAppFallbackUrl(intro: string, lines: Array<[string, string]>): string {
  const details = lines
    .filter(([, value]) => value.trim().length > 0)
    .map(([label, value]) => `• ${label}: ${value.trim()}`)
    .join('\n');
  const message = details ? `${intro}\n\n${details}` : intro;
  return `https://wa.me/${FORMSUBMIT_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

