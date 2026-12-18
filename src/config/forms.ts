import {
  CLARITY_OPTIONAL_QUESTION,
  CLARITY_QUESTIONS,
  CLARITY_SESSION_CONFIG,
} from './claritySession';
import { isOfficialProductionHost } from '../lib/analytics';
import { extractHostUtmParams, HostUtmParams } from '../lib/utm';

/**
 * Configuración centralizada de envío de formularios para RAÍZ · Anatolia Zapata:
 * - Worker oficial en producción: POST https://raiz-formularios.raizanatolia.workers.dev/v1/consultas
 * - Respaldo legacy FormSubmit.co con interruptor por ruta (sin envío doble).
 * - Mock aislado en vistas previas / desarrollo que jamás produce falsos positivos en producción.
 */

export const PRIVACY_POLICY_VERSION = 'web-v1' as const;

export const DEFAULT_CONSULTAS_API_URL =
  'https://raiz-formularios.raizanatolia.workers.dev/v1/consultas';

export const DEFAULT_TURNSTILE_SITE_KEY = '0x4AAAAAAG2XhZiu2CtpN3TI';

export const ALLOWED_PRODUCTION_ORIGINS = [
  'https://anatoliazapata.com',
  'https://www.anatoliazapata.com',
] as const;

export const PERSONA_SELECTION_OPTIONS = [
  'Comprender mejor mis decisiones',
  'Conocer Viaje RAÍZ',
  'Explorar mi Mapa RAÍZ',
  'Todavía no estoy segura',
] as const;

export const ORGANIZACION_EXPERIENCIA_OPTIONS = [
  'Talleres prácticos',
  'Conferencias',
  'Programas de acompañamiento',
  'Propuesta personalizada',
  'Otro',
] as const;

export const WHATSAPP_CONTACT = {
  digits: '51949465083',
  display: '+51 949 465 083',
} as const;

export const COMMERCIAL_EMAIL = 'raiz@anatoliazapata.com';

export function formatWhatsAppNumber(): string {
  return WHATSAPP_CONTACT.display;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_CONTACT.digits}?text=${encodeURIComponent(message)}`;
}

export const FORMSUBMIT_CONFIG = {
  recipientEmail: 'raizanatolia@gmail.com',
  whatsappNumber: WHATSAPP_CONTACT.digits,
  endpoint: 'https://formsubmit.co/ajax/raizanatolia@gmail.com',
  timeoutMs: 12000,
  subjects: {
    persona: 'RAÍZ | Nueva consulta personal',
    organizacion: 'RAÍZ | Nueva solicitud de organización',
    viaje: 'RAÍZ | Nueva consulta de Viaje RAÍZ',
    contacto: 'RAÍZ | Nueva consulta de contacto',
    claridad: 'RAÍZ | Solicitud de sesión de claridad',
  },
  template: 'table',
  captcha: 'false',
  honeypotField: '_honey',
  privacyNotice:
    'Utilizaremos la información que nos compartas exclusivamente para atender tu consulta.',
} as const;

export type ConsultationVariant = keyof typeof FORMSUBMIT_CONFIG.subjects;
export type ProductionFormTransport = 'worker' | 'legacy';
export type FormTransportMode = ProductionFormTransport | 'mock';

export const DEFAULT_ROUTE_TRANSPORTS: Record<ConsultationVariant, ProductionFormTransport> = {
  persona: 'worker',
  organizacion: 'worker',
  viaje: 'worker',
  contacto: 'worker',
  claridad: 'worker',
};

export interface ClarityAnswersInput {
  focusArea: string;
  changeStage: string;
  startTimeline: string;
  viajeInvestmentRange: string;
}

export interface InquirySubmissionInput {
  variant: ConsultationVariant;
  requestId?: string;
  name: string;
  email: string;
  organizacion?: string;
  selection?: string;
  experiencia?: string;
  whatsapp?: string;
  notes?: string;
  message?: string;
  additionalNotes?: string;
  clarityAnswers?: ClarityAnswersInput;
  privacyConsent: boolean;
  marketingConsent: boolean;
  originPage: string;
  utms?: HostUtmParams;
  turnstileToken?: string;
  website?: string;
}

export type WorkerInquiryPayload = HostUtmParams & {
  requestId: string;
  form: ConsultationVariant;
  name: string;
  email: string;
  privacy: true;
  privacyVersion: typeof PRIVACY_POLICY_VERSION;
  marketing: boolean;
  website: string;
  turnstileToken: string;
  selection?: string;
  notes?: string;
  organizacion?: string;
  experiencia?: string;
  message?: string;
  whatsapp?: string;
  focusArea?: string;
  changeStage?: string;
  startTimeline?: string;
  viajeInvestmentRange?: string;
  additionalNotes?: string;
};

export interface FormSubmitResult {
  ok: boolean;
  statusCode?: number;
  status?: 'received' | 'mocked' | 'legacy';
  transport?: FormTransportMode;
  needsTurnstileReset?: boolean;
  needsNewRequestId?: boolean;
  activationPending?: boolean;
  timedOut?: boolean;
  field?: string;
  message?: string;
}

export interface PreviewMockResponseConfig {
  statusCode: 202 | 403 | 409 | 422 | 429 | 503;
  field?: string;
  delayMs?: number;
}

export interface PreviewMockSubmissionLog {
  transport: 'mock';
  form: ConsultationVariant;
  url: string;
  method: 'POST';
  headers: Record<string, string>;
  referrerPolicy: 'no-referrer';
  credentials: 'omit';
  payload: WorkerInquiryPayload;
  responseStatus: number;
  timestamp: string;
}

declare global {
  interface Window {
    __RAIZ_CONSULTAS_MOCK__?: {
      nextResponse?: PreviewMockResponseConfig;
      submissions?: PreviewMockSubmissionLog[];
    };
  }
}

export function getConsultasApiUrl(): string {
  const raw = import.meta.env.VITE_CONSULTAS_API_URL;
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim();
  }
  return DEFAULT_CONSULTAS_API_URL;
}

export function getTurnstileSiteKey(): string {
  const raw = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim();
  }
  return DEFAULT_TURNSTILE_SITE_KEY;
}

/**
 * Resuelve el canal real en producción (Worker vs. rollback legacy por ruta).
 * Nunca retorna 'mock'.
 */
export function resolveProductionRouteTransport(
  variant: ConsultationVariant,
  envOverrides?: Record<string, string | undefined>
): ProductionFormTransport {
  const envSource = envOverrides ?? (import.meta.env as unknown as Record<string, string | undefined>);
  const specificKey = `VITE_FORM_TRANSPORT_${variant.toUpperCase()}`;
  const specificVal = envSource[specificKey]?.trim().toLowerCase();
  if (specificVal === 'legacy' || specificVal === 'worker') {
    return specificVal;
  }
  const globalVal = envSource.VITE_FORM_TRANSPORT?.trim().toLowerCase();
  if (globalVal === 'legacy' || globalVal === 'worker') {
    return globalVal;
  }
  return DEFAULT_ROUTE_TRANSPORTS[variant];
}

/**
 * En AI Studio, localhost y vistas previas fuerza siempre `'mock'`.
 * En producción oficial (`anatoliazapata.com` / `www.anatoliazapata.com`) usa `'worker'` o `'legacy'` por ruta, jamás `'mock'`.
 */
export function resolveFormTransport(variant: ConsultationVariant): FormTransportMode {
  if (!isOfficialProductionHost()) {
    return 'mock';
  }
  return resolveProductionRouteTransport(variant);
}

export function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback UUID v4 sintácticamente válido únicamente si crypto.randomUUID no estuviera disponible
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function getWorkerErrorMessage(status: number): string {
  switch (status) {
    case 403:
      return 'No pudimos validar la verificación de seguridad. Completa nuevamente la verificación y vuelve a intentar.';
    case 409:
      return 'Detectamos un cambio respecto al intento anterior. Generamos una nueva referencia de envío: verifica e inténtalo nuevamente.';
    case 422:
      return 'Algunos campos requieren revisión. Revisa los datos ingresados y vuelve a intentarlo.';
    case 429:
      return 'Recibimos varias solicitudes seguidas desde esta conexión. Por favor espera unos minutos antes de intentar de nuevo.';
    case 503:
      return 'El servicio de recepción no está disponible temporalmente. Tus datos siguen en pantalla para intentarlo más tarde o escribirnos por canal directo.';
    default:
      return 'No pudimos procesar tu consulta en este momento. Intenta nuevamente o contáctanos por canal directo.';
  }
}

export function buildWorkerPayload(
  input: InquirySubmissionInput,
  normalizedEmail: string,
  utms: HostUtmParams,
  requestId: string
): WorkerInquiryPayload {
  const safeUtms: HostUtmParams = {};
  if (utms.utm_source) safeUtms.utm_source = utms.utm_source;
  if (utms.utm_medium) safeUtms.utm_medium = utms.utm_medium;
  if (utms.utm_campaign) safeUtms.utm_campaign = utms.utm_campaign;
  if (utms.utm_content) safeUtms.utm_content = utms.utm_content;
  if (utms.utm_term) safeUtms.utm_term = utms.utm_term;

  const base: WorkerInquiryPayload = {
    requestId,
    form: input.variant,
    name: input.name.trim(),
    email: normalizedEmail,
    privacy: true,
    privacyVersion: PRIVACY_POLICY_VERSION,
    marketing: input.marketingConsent === true,
    website: '',
    turnstileToken: input.turnstileToken?.trim() || '',
    ...safeUtms,
  };

  if (input.variant === 'persona') {
    base.selection = input.selection?.trim() || '';
    const trimmedNotes = input.notes?.trim();
    if (trimmedNotes) {
      base.notes = trimmedNotes;
    }
    return base;
  }

  if (input.variant === 'organizacion') {
    base.organizacion = input.organizacion?.trim() || '';
    base.experiencia = input.experiencia?.trim() || '';
    const trimmedMsg = (input.message ?? input.notes)?.trim();
    if (trimmedMsg) {
      base.message = trimmedMsg;
    }
    return base;
  }

  if (input.variant === 'viaje') {
    base.message = (input.message ?? input.notes)?.trim() || '';
    return base;
  }

  if (input.variant === 'contacto') {
    base.message = (input.message ?? input.notes)?.trim() || '';
    return base;
  }

  // 'claridad' (/agenda/): campos estrictos sin `message`
  base.whatsapp = input.whatsapp?.trim() || '';
  if (input.clarityAnswers) {
    base.focusArea = input.clarityAnswers.focusArea;
    base.changeStage = input.clarityAnswers.changeStage;
    base.startTimeline = input.clarityAnswers.startTimeline;
    base.viajeInvestmentRange = input.clarityAnswers.viajeInvestmentRange;
  }
  const trimmedAdditionalNotes = (input.additionalNotes ?? input.notes)?.trim();
  if (trimmedAdditionalNotes) {
    base.additionalNotes = trimmedAdditionalNotes;
  }
  return base;
}

function buildLegacyFormSubmitPayload(
  input: InquirySubmissionInput,
  normalizedEmail: string,
  utms: HostUtmParams
): Record<string, string> {
  const base: Record<string, string> = {
    _subject: FORMSUBMIT_CONFIG.subjects[input.variant],
    _template: FORMSUBMIT_CONFIG.template,
    _captcha: FORMSUBMIT_CONFIG.captcha,
    _honey: '',
    email: normalizedEmail,
    Nombre: input.name.trim(),
    'Correo electrónico': normalizedEmail,
    Politica_de_Privacidad: `Aceptada expresamente (v${PRIVACY_POLICY_VERSION})`,
    Comunicaciones_marketing: input.marketingConsent
      ? 'Sí, desea recibir reflexiones y recursos de RAÍZ'
      : 'No autorizó comunicaciones comerciales',
    Origen_pagina: input.originPage,
  };

  if (input.variant === 'persona') {
    base['Tipo de formulario'] = 'Acompañamiento individual (Personas)';
    if (input.selection) base['Interés principal'] = input.selection.trim();
    base['Mensaje o notas'] = input.notes?.trim() || 'Sin notas adicionales';
  } else if (input.variant === 'organizacion') {
    base['Tipo de formulario'] = 'Consultas comerciales (Organizaciones)';
    if (input.organizacion) base['Empresa u organización'] = input.organizacion.trim();
    if (input.experiencia) base['Tipo de experiencia'] = input.experiencia.trim();
    base['Contexto o necesidad'] = (input.message ?? input.notes)?.trim() || 'Sin notas adicionales';
  } else if (input.variant === 'viaje') {
    base['Tipo de formulario'] = 'Viaje RAÍZ';
    base.Mensaje = (input.message ?? input.notes)?.trim() || 'Sin comentarios adicionales';
  } else if (input.variant === 'contacto') {
    base['Tipo de formulario'] = 'Contacto';
    base.Mensaje = (input.message ?? input.notes)?.trim() || '';
  } else if (input.variant === 'claridad') {
    base.Servicio = CLARITY_SESSION_CONFIG.summaryLine;
    base.Inversion_sesion = CLARITY_SESSION_CONFIG.investmentLine;
    base.Descuento_Viaje_RAIZ = CLARITY_SESSION_CONFIG.viajeRaizDiscountNote;
    base.WhatsApp = input.whatsapp?.trim() || '';
    if (input.clarityAnswers) {
      base[`1. ${CLARITY_QUESTIONS[0].label}`] = input.clarityAnswers.focusArea;
      base[`2. ${CLARITY_QUESTIONS[1].label}`] = input.clarityAnswers.changeStage;
      base[`3. ${CLARITY_QUESTIONS[2].label}`] = input.clarityAnswers.startTimeline;
      base[`4. ${CLARITY_QUESTIONS[3].label}`] = input.clarityAnswers.viajeInvestmentRange;
    }
    base[`5. ${CLARITY_OPTIONAL_QUESTION.label}`] =
      (input.additionalNotes ?? input.notes)?.trim() || 'Sin comentarios adicionales';
  }

  if (utms.utm_source) base.utm_source = utms.utm_source;
  if (utms.utm_medium) base.utm_medium = utms.utm_medium;
  if (utms.utm_campaign) base.utm_campaign = utms.utm_campaign;
  if (utms.utm_content) base.utm_content = utms.utm_content;
  if (utms.utm_term) base.utm_term = utms.utm_term;

  return base;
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
      return { ok: true, statusCode: response.status, status: 'legacy', transport: 'legacy' };
    }

    if (
      data &&
      typeof data.message === 'string' &&
      (data.message.toLowerCase().includes('activate') ||
        data.message.toLowerCase().includes('activar') ||
        data.message.toLowerCase().includes('confirm'))
    ) {
      return {
        ok: false,
        transport: 'legacy',
        activationPending: true,
        message: data.message,
      };
    }

    return {
      ok: false,
      transport: 'legacy',
      message: 'El servicio de correo de respaldo no pudo completar el envío en este momento.',
    };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      transport: 'legacy',
      timedOut: isAbort,
      message: isAbort
        ? 'El servidor tardó demasiado en responder y cancelamos la espera para no bloquearte.'
        : 'No pudimos conectar con el servidor de formularios en este momento.',
    };
  } finally {
    window.clearTimeout(timerId);
  }
}

async function submitToPreviewMock(
  apiUrl: string,
  payload: WorkerInquiryPayload
): Promise<FormSubmitResult> {
  // Doble barrera de seguridad: jamás ejecutar simulaciones en el dominio oficial de producción
  if (isOfficialProductionHost()) {
    return {
      ok: false,
      statusCode: 503,
      transport: 'worker',
      needsTurnstileReset: true,
      message: getWorkerErrorMessage(503),
    };
  }

  const mockConfig = typeof window !== 'undefined' ? window.__RAIZ_CONSULTAS_MOCK__ : undefined;
  const override = mockConfig?.nextResponse;
  if (mockConfig && mockConfig.nextResponse) {
    mockConfig.nextResponse = undefined;
  }

  const delayMs = override?.delayMs ?? 180;
  await new Promise((resolve) => window.setTimeout(resolve, delayMs));

  const statusCode = override?.statusCode ?? 202;

  if (typeof window !== 'undefined') {
    window.__RAIZ_CONSULTAS_MOCK__ = window.__RAIZ_CONSULTAS_MOCK__ || {};
    window.__RAIZ_CONSULTAS_MOCK__.submissions = window.__RAIZ_CONSULTAS_MOCK__.submissions || [];
    window.__RAIZ_CONSULTAS_MOCK__.submissions.push({
      transport: 'mock',
      form: payload.form,
      url: apiUrl,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
      payload,
      responseStatus: statusCode,
      timestamp: new Date().toISOString(),
    });
  }

  if (statusCode === 202) {
    return {
      ok: true,
      statusCode: 202,
      status: 'received',
      transport: 'mock',
    };
  }

  return {
    ok: false,
    statusCode,
    transport: 'mock',
    field: override?.field,
    needsTurnstileReset: true,
    needsNewRequestId: statusCode === 409,
    message: getWorkerErrorMessage(statusCode),
  };
}

/**
 * Punto único de envío para los 5 formularios del sitio:
 * - En vistas previas / localhost usa siempre el mock aislado (`submitToPreviewMock`).
 * - En producción oficial (`anatoliazapata.com` / `www.anatoliazapata.com`) envía al Worker
 *   salvo que la ruta tenga activado el interruptor de rollback a `legacy`.
 */
export async function submitInquiry(
  input: InquirySubmissionInput,
  options?: { requestId?: string; timeoutMs?: number }
): Promise<FormSubmitResult> {
  if (input.website && input.website.trim().length > 0) {
    return { ok: true, statusCode: 202, status: 'received' };
  }

  if (!input.privacyConsent) {
    return {
      ok: false,
      field: 'privacyConsent',
      message: 'Es necesario aceptar la Política de Privacidad para enviar tu consulta.',
    };
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  const utms = input.utms ?? extractHostUtmParams();
  const transport = resolveFormTransport(input.variant);

  if (transport === 'legacy') {
    const legacyPayload = buildLegacyFormSubmitPayload(input, normalizedEmail, utms);
    return submitToFormSubmit(legacyPayload, options?.timeoutMs ?? FORMSUBMIT_CONFIG.timeoutMs);
  }

  const requestId = options?.requestId || input.requestId || createIdempotencyKey();
  const apiUrl = getConsultasApiUrl();
  const workerPayload = buildWorkerPayload(input, normalizedEmail, utms, requestId);

  if (!workerPayload.turnstileToken) {
    return {
      ok: false,
      statusCode: 403,
      transport,
      needsTurnstileReset: true,
      message: 'Por favor completa la verificación de seguridad antes de enviar tu consulta.',
    };
  }

  if (transport === 'mock') {
    return submitToPreviewMock(apiUrl, workerPayload);
  }

  const controller = new AbortController();
  const timeoutMs = options?.timeoutMs ?? FORMSUBMIT_CONFIG.timeoutMs;
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify(workerPayload),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as
      | { ok?: unknown; status?: unknown; field?: unknown }
      | null;

    if (response.status === 202 && data?.ok === true && data?.status === 'received') {
      return {
        ok: true,
        statusCode: 202,
        status: 'received',
        transport: 'worker',
      };
    }

    const status = response.status;
    return {
      ok: false,
      statusCode: status,
      transport: 'worker',
      field: typeof data?.field === 'string' ? data.field : undefined,
      needsTurnstileReset: true,
      needsNewRequestId: status === 409,
      message: getWorkerErrorMessage(status),
    };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      transport: 'worker',
      timedOut: isAbort,
      needsTurnstileReset: true,
      message: isAbort
        ? 'El servidor tardó demasiado en responder y cancelamos la espera para no bloquearte.'
        : 'No pudimos conectar con el servicio de consultas en este momento.',
    };
  } finally {
    window.clearTimeout(timerId);
  }
}

/**
 * Enlace de respaldo por correo sin volcar datos personales, teléfonos, mensajes ni respuestas en la URL.
 */
export function buildMailtoFallbackUrl(subject: string, genericIntro?: string): string {
  const safeIntro =
    genericIntro?.trim() ||
    'Hola Anatolia,\n\nTe escribo desde el sitio web de RAÍZ para compartirte mi consulta:\n';
  return `mailto:${COMMERCIAL_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(safeIntro)}`;
}

/**
 * Enlace de respaldo por WhatsApp sin volcar datos personales, teléfonos, mensajes ni respuestas en la URL.
 */
export function buildWhatsAppFallbackUrl(genericIntro: string): string {
  return buildWhatsAppUrl(genericIntro.trim());
}
