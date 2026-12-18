import {
  ClarityAnswersPayload,
  ConsultationErrorResponse,
  ConsultationVariant,
  NormalizedConsultation,
  UtmAttribution,
} from './types';

export const MAX_PAYLOAD_BYTES = 16384;

const ALLOWED_VARIANTS: ReadonlySet<ConsultationVariant> = new Set([
  'persona',
  'organizacion',
  'viaje',
  'contacto',
  'claridad',
]);

const FORBIDDEN_CLIENT_KEYS: ReadonlySet<string> = new Set([
  'listIds',
  'unlinkListIds',
  'listId',
  'to',
  'cc',
  'bcc',
  'recipient',
  'recipientEmail',
  'subject',
  '_subject',
  'templateId',
  'smtpTemplate',
  'emailBlacklisted',
  'apiKey',
  '__proto__',
  'constructor',
  'prototype',
]);

const PERSONA_SELECTIONS: ReadonlySet<string> = new Set([
  'Comprender mejor mis decisiones',
  'Conocer Viaje RAÍZ',
  'Explorar mi Mapa RAÍZ',
  'Todavía no estoy segura',
]);

const ORGANIZACION_SELECTIONS: ReadonlySet<string> = new Set([
  'Taller',
  'Conferencia',
  'Programa de acompañamiento',
  'Necesitamos orientación',
  'Talleres prácticos',
  'Conferencias',
  'Programas de acompañamiento',
  'Propuesta personalizada',
  'Otro',
  'Otro formato',
]);

const CLARITY_OPTIONS = {
  focusArea: new Set([
    'Claridad para tomar decisiones',
    'Gestionar mis emociones y la culpa',
    'Encontrar equilibrio entre mi vida personal, familiar y laboral',
    'Recuperar mi motivación y dirección',
    'Dejar de postergarme y pasar a la acción',
    'Otro',
  ]),
  changeStage: new Set([
    'Quiero empezar pronto',
    'Estoy buscando cómo hacerlo',
    'Estoy explorando opciones',
    'Todavía no sé por dónde empezar',
  ]),
  startTimeline: new Set([
    'Lo antes posible',
    'En los próximos 30 días',
    'En los próximos 3 meses',
    'Más adelante',
  ]),
  viajeInvestmentRange: new Set([
    'Menos de US$900',
    'Entre US$900 y US$1,199',
    'Entre US$1,200 y US$1,499',
    'US$1,500 o más',
    'Necesitaría conocer las opciones de pago',
  ]),
} as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SAFE_UTM_VALUE_REGEX = /^[a-zA-Z0-9._:/+\-]+$/;
const UTM_KEYS: ReadonlyArray<keyof UtmAttribution> = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
];

function stripUnsafeControlChars(input: string): string {
  // Conserva saltos de línea simples \n y espacios, elimina caracteres de control ASCII peligrosos
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateUtms(raw: unknown): UtmAttribution {
  if (!isPlainRecord(raw)) return {};
  const clean: UtmAttribution = {};
  for (const key of UTM_KEYS) {
    const candidate = raw[key];
    if (typeof candidate !== 'string') continue;
    const trimmed = candidate.trim();
    if (
      !trimmed ||
      trimmed.length > 80 ||
      trimmed.includes('@') ||
      /https?:\/\//i.test(trimmed) ||
      !SAFE_UTM_VALUE_REGEX.test(trimmed)
    ) {
      continue;
    }
    clean[key] = trimmed;
  }
  return clean;
}

function isValidInternationalWhatsApp(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 32) return false;
  const startsWithPrefix = trimmed.startsWith('+') || trimmed.startsWith('00');
  const digits = trimmed.replace(/\D/g, '');
  return startsWithPrefix && digits.length >= 8 && digits.length <= 16;
}

export type ValidationOutcome =
  | { status: 'ok'; data: NormalizedConsultation; turnstileToken?: string }
  | { status: 'honeypot' }
  | { status: 'error'; httpStatus: number; error: ConsultationErrorResponse };

export function validateConsultationPayload(
  rawBody: unknown,
  options: { defaultPrivacyVersion: string; now?: Date }
): ValidationOutcome {
  if (!isPlainRecord(rawBody)) {
    return {
      status: 'error',
      httpStatus: 400,
      error: {
        ok: false,
        code: 'INVALID_JSON',
        message: 'La solicitud no tiene un formato válido.',
      },
    };
  }

  for (const key of Object.keys(rawBody)) {
    if (FORBIDDEN_CLIENT_KEYS.has(key)) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'FORBIDDEN_FIELD',
          message: 'La solicitud contiene parámetros no permitidos.',
        },
      };
    }
  }

  const honey = typeof rawBody._honey === 'string' ? rawBody._honey.trim() : '';
  if (honey.length > 0) {
    return { status: 'honeypot' };
  }

  const rawVariant = rawBody.variant;
  if (
    typeof rawVariant !== 'string' ||
    !ALLOWED_VARIANTS.has(rawVariant as ConsultationVariant)
  ) {
    return {
      status: 'error',
      httpStatus: 400,
      error: {
        ok: false,
        code: 'VALIDATION_ERROR',
        field: 'variant',
        message: 'El tipo de formulario indicado no es válido.',
      },
    };
  }
  const variant = rawVariant as ConsultationVariant;

  const rawName = typeof rawBody.name === 'string' ? stripUnsafeControlChars(rawBody.name) : '';
  if (rawName.length < 2 || rawName.length > 120) {
    return {
      status: 'error',
      httpStatus: 400,
      error: {
        ok: false,
        code: 'VALIDATION_ERROR',
        field: 'name',
        message: 'Por favor, indica un nombre válido (entre 2 y 120 caracteres).',
      },
    };
  }

  const rawEmail =
    typeof rawBody.email === 'string'
      ? stripUnsafeControlChars(rawBody.email).toLowerCase()
      : '';
  if (
    !rawEmail ||
    rawEmail.length > 180 ||
    /[\r\n]/.test(rawEmail) ||
    !EMAIL_REGEX.test(rawEmail)
  ) {
    return {
      status: 'error',
      httpStatus: 400,
      error: {
        ok: false,
        code: 'VALIDATION_ERROR',
        field: 'email',
        message: 'Por favor, ingresa un correo electrónico válido.',
      },
    };
  }

  if (rawBody.privacyConsent !== true) {
    return {
      status: 'error',
      httpStatus: 400,
      error: {
        ok: false,
        code: 'VALIDATION_ERROR',
        field: 'privacyConsent',
        message: 'Debes aceptar la Política de Privacidad para enviar tu consulta.',
      },
    };
  }

  const marketingConsent = rawBody.marketingConsent === true;
  const rawVersion =
    typeof rawBody.privacyPolicyVersion === 'string'
      ? stripUnsafeControlChars(rawBody.privacyPolicyVersion).slice(0, 32)
      : '';
  const privacyPolicyVersion = rawVersion || options.defaultPrivacyVersion;

  const originPageRaw =
    typeof rawBody.originPage === 'string'
      ? stripUnsafeControlChars(rawBody.originPage).slice(0, 120)
      : '';
  const originPage = originPageRaw.startsWith('/') ? originPageRaw : `/${variant}/`;

  const rawNotes =
    typeof rawBody.notes === 'string' ? stripUnsafeControlChars(rawBody.notes) : '';

  const turnstileToken =
    typeof rawBody.turnstileToken === 'string'
      ? rawBody.turnstileToken.trim().slice(0, 4096)
      : undefined;

  let organization: string | undefined;
  let selection: string | undefined;
  let inquiryType: 'persona' | 'organizacion' | undefined;
  let whatsapp: string | undefined;
  let clarityAnswers: ClarityAnswersPayload | undefined;

  if (variant === 'persona') {
    const sel =
      typeof rawBody.selection === 'string' ? stripUnsafeControlChars(rawBody.selection) : '';
    if (!PERSONA_SELECTIONS.has(sel)) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'selection',
          message: 'Selecciona una opción válida para tu consulta.',
        },
      };
    }
    if (rawNotes.length > 500) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'notes',
          message: 'Las notas no pueden superar los 500 caracteres.',
        },
      };
    }
    selection = sel;
  } else if (variant === 'organizacion') {
    const org =
      typeof rawBody.organization === 'string'
        ? stripUnsafeControlChars(rawBody.organization)
        : '';
    if (org.length < 2 || org.length > 140) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'organization',
          message: 'Por favor, indica el nombre de tu empresa u organización.',
        },
      };
    }
    const sel =
      typeof rawBody.selection === 'string' ? stripUnsafeControlChars(rawBody.selection) : '';
    if (!ORGANIZACION_SELECTIONS.has(sel)) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'selection',
          message: 'Selecciona una modalidad válida para tu organización.',
        },
      };
    }
    if (rawNotes.length > 700) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'notes',
          message: 'El mensaje no puede superar los 700 caracteres.',
        },
      };
    }
    organization = org;
    selection = sel;
  } else if (variant === 'viaje') {
    if (rawNotes.length < 2 || rawNotes.length > 1500) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'notes',
          message: 'Cuéntanos brevemente qué te motiva a realizar Viaje RAÍZ (máximo 1500 caracteres).',
        },
      };
    }
  } else if (variant === 'contacto') {
    const typeVal = rawBody.inquiryType;
    if (typeVal !== 'persona' && typeVal !== 'organizacion') {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'inquiryType',
          message: 'Selecciona si tu consulta es personal o para una organización.',
        },
      };
    }
    if (rawNotes.length < 2 || rawNotes.length > 2000) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'notes',
          message: 'Por favor, escribe un mensaje válido (máximo 2000 caracteres).',
        },
      };
    }
    inquiryType = typeVal;
  } else if (variant === 'claridad') {
    const rawWa =
      typeof rawBody.whatsapp === 'string' ? stripUnsafeControlChars(rawBody.whatsapp) : '';
    if (!isValidInternationalWhatsApp(rawWa)) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'whatsapp',
          message:
            'Ingresa un número de WhatsApp válido con prefijo internacional (ej. +51 949 465 083).',
        },
      };
    }

    if (!isPlainRecord(rawBody.clarityAnswers)) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'clarityAnswers',
          message: 'Completa las cuatro preguntas previas de la Sesión de Claridad.',
        },
      };
    }

    const focusArea =
      typeof rawBody.clarityAnswers.focusArea === 'string'
        ? stripUnsafeControlChars(rawBody.clarityAnswers.focusArea)
        : '';
    const changeStage =
      typeof rawBody.clarityAnswers.changeStage === 'string'
        ? stripUnsafeControlChars(rawBody.clarityAnswers.changeStage)
        : '';
    const startTimeline =
      typeof rawBody.clarityAnswers.startTimeline === 'string'
        ? stripUnsafeControlChars(rawBody.clarityAnswers.startTimeline)
        : '';
    const viajeInvestmentRange =
      typeof rawBody.clarityAnswers.viajeInvestmentRange === 'string'
        ? stripUnsafeControlChars(rawBody.clarityAnswers.viajeInvestmentRange)
        : '';

    if (
      !CLARITY_OPTIONS.focusArea.has(focusArea) ||
      !CLARITY_OPTIONS.changeStage.has(changeStage) ||
      !CLARITY_OPTIONS.startTimeline.has(startTimeline) ||
      !CLARITY_OPTIONS.viajeInvestmentRange.has(viajeInvestmentRange)
    ) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'clarityAnswers',
          message: 'Una o más respuestas seleccionadas no corresponden a las opciones vigentes.',
        },
      };
    }

    if (rawNotes.length > 600) {
      return {
        status: 'error',
        httpStatus: 400,
        error: {
          ok: false,
          code: 'VALIDATION_ERROR',
          field: 'notes',
          message: 'El comentario adicional no puede superar los 600 caracteres.',
        },
      };
    }

    whatsapp = rawWa;
    clarityAnswers = {
      focusArea,
      changeStage,
      startTimeline,
      viajeInvestmentRange,
    };
  }

  const receivedAtIso = (options.now || new Date()).toISOString();

  return {
    status: 'ok',
    ...(turnstileToken ? { turnstileToken } : {}),
    data: {
      variant,
      name: rawName,
      email: rawEmail,
      ...(organization ? { organization } : {}),
      ...(selection ? { selection } : {}),
      ...(inquiryType ? { inquiryType } : {}),
      ...(whatsapp ? { whatsapp } : {}),
      ...(rawNotes ? { notes: rawNotes } : {}),
      ...(clarityAnswers ? { clarityAnswers } : {}),
      privacyConsent: true,
      privacyPolicyVersion,
      marketingConsent,
      originPage,
      utms: validateUtms(rawBody.utms),
      receivedAtIso,
    },
  };
}
