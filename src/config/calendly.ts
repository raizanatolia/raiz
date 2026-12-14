/**
 * Configuración centralizada de Calendly para RAÍZ · Anatolia Zapata
 * Única fuente de verdad para la URL oficial del evento y opciones de integración.
 */

export const CALENDLY_CONFIG = {
  eventUrl: 'https://calendly.com/raizanatolia/30min',
  widgetScriptUrl: 'https://assets.calendly.com/assets/external/widget.js',
  allowedOrigin: 'https://calendly.com',
  embedOptions: {
    background_color: 'fbf8f2',
    text_color: '363d28',
    primary_color: '5a6836',
    locale: 'es',
  },
  loadTimeoutMs: 12000,
} as const;

export interface CalendlyUtmParams {
  utmCampaign?: string;
  utmSource?: string;
  utmMedium?: string;
  utmContent?: string;
  utmTerm?: string;
}

const UTM_KEY_MAP: Array<[keyof CalendlyUtmParams, string]> = [
  ['utmCampaign', 'utm_campaign'],
  ['utmSource', 'utm_source'],
  ['utmMedium', 'utm_medium'],
  ['utmContent', 'utm_content'],
  ['utmTerm', 'utm_term'],
];

/**
 * Extrae parámetros UTM válidos de la URL actual sin incluir datos personales (PII).
 */
export function extractHostUtmParams(): CalendlyUtmParams {
  if (typeof window === 'undefined') return {};
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const utm: CalendlyUtmParams = {};

    for (const [camelKey, snakeKey] of UTM_KEY_MAP) {
      const value = searchParams.get(snakeKey)?.trim();
      if (value) {
        utm[camelKey] = value.slice(0, 180);
      }
    }

    return utm;
  } catch {
    return {};
  }
}

/**
 * Construye la URL de Calendly para el widget inline respetando parámetros visuales
 * oficialmente admitidos y conservando UTMs de campaña/PDF.
 */
export function buildCalendlyEmbedUrl(): string {
  const url = new URL(CALENDLY_CONFIG.eventUrl);

  url.searchParams.set('background_color', CALENDLY_CONFIG.embedOptions.background_color);
  url.searchParams.set('text_color', CALENDLY_CONFIG.embedOptions.text_color);
  url.searchParams.set('primary_color', CALENDLY_CONFIG.embedOptions.primary_color);
  url.searchParams.set('locale', CALENDLY_CONFIG.embedOptions.locale);

  const utm = extractHostUtmParams();
  for (const [camelKey, snakeKey] of UTM_KEY_MAP) {
    const val = utm[camelKey];
    if (val) {
      url.searchParams.set(snakeKey, val);
    }
  }

  return url.toString();
}

/**
 * Construye el enlace externo de respaldo preservando UTMs de origen si existen.
 */
export function buildCalendlyFallbackUrl(): string {
  const url = new URL(CALENDLY_CONFIG.eventUrl);
  const utm = extractHostUtmParams();

  for (const [camelKey, snakeKey] of UTM_KEY_MAP) {
    const val = utm[camelKey];
    if (val) {
      url.searchParams.set(snakeKey, val);
    }
  }

  return url.toString();
}
