/**
 * Manejo estricto y seguro de parámetros UTM de campaña para atribución.
 * - Conserva únicamente las 5 etiquetas UTM estándar permitidas.
 * - Acota longitud, valida formato y rechaza correos o datos personales (PII).
 * - Nunca identifica personas ni otorga autorizaciones.
 */

export interface HostUtmParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

export const ALLOWED_UTM_KEYS: ReadonlyArray<keyof HostUtmParams> = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const;

const UTM_STORAGE_KEY = 'raiz_campaign_utm_v1';
const MAX_UTM_LENGTH = 80;
const SAFE_UTM_VALUE_REGEX = /^[a-zA-Z0-9._:/+\-]+$/;

function sanitizeUtmValue(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_UTM_LENGTH) return undefined;
  // Rechazar correos, esquemas web completos o valores con posibles datos personales
  if (trimmed.includes('@') || /https?:\/\//i.test(trimmed)) return undefined;
  if (!SAFE_UTM_VALUE_REGEX.test(trimmed)) return undefined;
  return trimmed;
}

function readStoredUtms(): HostUtmParams {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: HostUtmParams = {};
    for (const key of ALLOWED_UTM_KEYS) {
      const val = typeof parsed[key] === 'string' ? sanitizeUtmValue(parsed[key]) : undefined;
      if (val) clean[key] = val;
    }
    return clean;
  } catch {
    return {};
  }
}

function persistStoredUtms(utm: HostUtmParams): void {
  if (typeof window === 'undefined') return;
  try {
    if (Object.keys(utm).length > 0) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utm));
    }
  } catch {
    // Ignorar errores de almacenamiento privado
  }
}

/**
 * Extrae parámetros UTM válidos de la URL actual (y los conserva en la sesión actual
 * para navegación interna sin perder atribución ni almacenar datos personales).
 */
export function extractHostUtmParams(): HostUtmParams {
  if (typeof window === 'undefined') return {};
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const fromUrl: HostUtmParams = {};

    for (const key of ALLOWED_UTM_KEYS) {
      const cleanVal = sanitizeUtmValue(searchParams.get(key));
      if (cleanVal) {
        fromUrl[key] = cleanVal;
      }
    }

    if (Object.keys(fromUrl).length > 0) {
      persistStoredUtms(fromUrl);
      return fromUrl;
    }

    return readStoredUtms();
  } catch {
    return {};
  }
}

/**
 * Construye una cadena query string con únicamente los UTM permitidos presentes en la URL actual
 * para preservarlos en transiciones SPA seguras.
 */
export function buildPreservedUtmSearch(currentSearch: string): string {
  try {
    const incoming = new URLSearchParams(currentSearch);
    const clean = new URLSearchParams();
    for (const key of ALLOWED_UTM_KEYS) {
      const val = sanitizeUtmValue(incoming.get(key));
      if (val) {
        clean.set(key, val);
      }
    }
    const serialized = clean.toString();
    return serialized ? `?${serialized}` : '';
  } catch {
    return '';
  }
}
