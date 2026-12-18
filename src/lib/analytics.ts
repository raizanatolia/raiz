/**
 * Controlador centralizado de analítica y atribución para RAÍZ · Anatolia Zapata.
 * - Activa Meta Pixel (1186433330551183) y Metricool únicamente en producción
 *   sobre el dominio oficial https://anatoliazapata.com y solo tras consentimiento afirmativo.
 * - En desarrollo y vista previa usa simulaciones verificables en memoria sin enviar tráfico real.
 * - Nunca registra nombres, correos, teléfonos, respuestas ni texto libre.
 */

import { getPrivacyPreferences, PrivacyPreferencesState } from './consent';
import { extractHostUtmParams } from './utm';

export const META_PIXEL_ID = '1186433330551183';
export const META_PIXEL_SCRIPT_URL = 'https://connect.facebook.net/en_US/fbevents.js';
export const METRICOOL_SCRIPT_URL = 'https://tracker.metricool.com/resources/be.js';
export const METRICOOL_HASH = 'ad22ddb6eb60a8476b563bcff4c2e2c9';

export interface SimulationLogEntry {
  provider: 'meta' | 'metricool';
  action: string;
  path?: string;
  details?: Record<string, string | number | boolean>;
  timestamp: string;
}

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
      push?: (...args: unknown[]) => void;
    };
    _fbq?: Window['fbq'];
    beTracker?: {
      t: (options: { hash: string }) => void;
    };
    __RAIZ_TRACKING_SIMULATION__?: SimulationLogEntry[];
    __RAIZ_SIMULATE_BLOCKER__?: boolean;
  }
}

let metaScriptPromise: Promise<void> | null = null;
let metaInitializedInSession = false;
let metaRealScriptInjected = false;
let lastTrackedMetaPath: string | null = null;
let inFlightMetaPath: string | null = null;

let metricoolScriptPromise: Promise<void> | null = null;
let metricoolDocTracked = false;
let metricoolRealScriptInjected = false;

export function isOfficialProductionHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return (
    import.meta.env.PROD &&
    (host === 'anatoliazapata.com' || host === 'www.anatoliazapata.com')
  );
}

function recordSimulationEvent(entry: Omit<SimulationLogEntry, 'timestamp'>): void {
  if (typeof window === 'undefined') return;
  window.__RAIZ_TRACKING_SIMULATION__ = window.__RAIZ_TRACKING_SIMULATION__ || [];
  window.__RAIZ_TRACKING_SIMULATION__.push({
    ...entry,
    timestamp: new Date().toISOString(),
  });
}

function getSafeUtmDetails(): Record<string, string> {
  const utm = extractHostUtmParams();
  const safe: Record<string, string> = {};
  if (utm.utm_source) safe.utm_source = utm.utm_source;
  if (utm.utm_medium) safe.utm_medium = utm.utm_medium;
  if (utm.utm_campaign) safe.utm_campaign = utm.utm_campaign;
  if (utm.utm_content) safe.utm_content = utm.utm_content;
  if (utm.utm_term) safe.utm_term = utm.utm_term;
  return safe;
}

/**
 * Cargador estándar asíncrono e idempotente de Meta Pixel.
 * Solo se invoca si advertising === true y en dominio oficial de producción.
 */
function ensureMetaPixelLoaded(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(false);
  }

  if (window.__RAIZ_SIMULATE_BLOCKER__) {
    return Promise.resolve(false);
  }

  if (!isOfficialProductionHost()) {
    return Promise.resolve(true);
  }

  if (!window.fbq) {
    const f = window;
    const n: NonNullable<Window['fbq']> = function (...args: unknown[]) {
      if (n.callMethod) {
        n.callMethod(...args);
      } else if (n.queue) {
        n.queue.push(args);
      }
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    f.fbq = n;
  }

  if (metaScriptPromise) {
    return metaScriptPromise.then(() => true).catch(() => false);
  }

  const existing = document.querySelector<HTMLScriptElement>(
    `script[data-meta-pixel="true"], script[src="${META_PIXEL_SCRIPT_URL}"]`
  );
  if (existing) {
    metaRealScriptInjected = true;
    metaScriptPromise = Promise.resolve();
    return Promise.resolve(true);
  }

  metaScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.async = true;
    script.src = META_PIXEL_SCRIPT_URL;
    script.setAttribute('data-meta-pixel', 'true');
    script.addEventListener(
      'load',
      () => {
        metaRealScriptInjected = true;
        resolve();
      },
      { once: true }
    );
    script.addEventListener(
      'error',
      () => {
        metaScriptPromise = null;
        reject(new Error('Meta Pixel bloqueado o no disponible.'));
      },
      { once: true }
    );

    const firstScript = document.getElementsByTagName('script')[0];
    if (firstScript && firstScript.parentNode) {
      firstScript.parentNode.insertBefore(script, firstScript);
    } else {
      document.head.appendChild(script);
    }
  });

  return metaScriptPromise.then(() => true).catch(() => false);
}

function initMetaPixelOnce(): void {
  if (metaInitializedInSession) return;
  if (!getPrivacyPreferences().advertising) return;

  metaInitializedInSession = true;

  if (!isOfficialProductionHost()) {
    recordSimulationEvent({
      provider: 'meta',
      action: 'init',
      details: { pixelId: META_PIXEL_ID },
    });
    return;
  }

  if (typeof window.fbq === 'function') {
    window.fbq('init', META_PIXEL_ID);
  }
}

/**
 * Cargador único, asíncrono e idempotente de Metricool.
 * Ejecuta window.beTracker.t({ hash }) tras onload una sola vez por carga de documento.
 */
function ensureMetricoolTrackedOnce(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!getPrivacyPreferences().analytics) return;
  if (metricoolDocTracked) return;
  if (window.__RAIZ_SIMULATE_BLOCKER__) return;

  const startMetricool = () => {
    if (metricoolDocTracked) return;
    if (!getPrivacyPreferences().analytics) return;
    if (window.__RAIZ_SIMULATE_BLOCKER__) return;

    if (!isOfficialProductionHost()) {
      metricoolDocTracked = true;
      recordSimulationEvent({
        provider: 'metricool',
        action: 'beTracker.t',
        path: window.location.pathname || '/',
        details: { hash: METRICOOL_HASH },
      });
      return;
    }

    const runMetricoolInit = () => {
      if (metricoolDocTracked) return;
      if (!getPrivacyPreferences().analytics) return;
      if (window.beTracker && typeof window.beTracker.t === 'function') {
        metricoolDocTracked = true;
        window.beTracker.t({ hash: METRICOOL_HASH });
      }
    };

    if (window.beTracker && typeof window.beTracker.t === 'function') {
      runMetricoolInit();
      return;
    }

    if (metricoolScriptPromise) {
      void metricoolScriptPromise.then(runMetricoolInit).catch(() => {});
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-metricool-tracker="true"], script[src="${METRICOOL_SCRIPT_URL}"]`
    );
    if (existing) {
      metricoolRealScriptInjected = true;
      runMetricoolInit();
      return;
    }

    metricoolScriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.type = 'text/javascript';
      script.async = true;
      script.src = METRICOOL_SCRIPT_URL;
      script.setAttribute('data-metricool-tracker', 'true');

      script.addEventListener(
        'load',
        () => {
          metricoolRealScriptInjected = true;
          runMetricoolInit();
          resolve();
        },
        { once: true }
      );

      script.addEventListener(
        'error',
        () => {
          metricoolScriptPromise = null;
          reject(new Error('Metricool bloqueado o no disponible.'));
        },
        { once: true }
      );

      const head = document.getElementsByTagName('head')[0] || document.head || document.body;
      head.appendChild(script);
    });

    void metricoolScriptPromise.catch(() => {});
  };

  if (document.readyState === 'complete') {
    startMetricool();
  } else {
    window.addEventListener('load', startMetricool, { once: true });
  }
}

/**
 * Punto único de control para PageView de Meta Pixel y carga inicial de Metricool.
 * Previene duplicaciones por StrictMode, anclas, cambios de campo o re-renders.
 */
export async function syncTrackingForRoute(normalizedPath: string): Promise<void> {
  if (typeof window === 'undefined') return;
  const prefs = getPrivacyPreferences();

  if (prefs.analytics) {
    ensureMetricoolTrackedOnce();
  }

  if (!prefs.advertising) {
    return;
  }

  if (lastTrackedMetaPath === normalizedPath || inFlightMetaPath === normalizedPath) {
    return;
  }
  inFlightMetaPath = normalizedPath;

  try {
    const loaded = await ensureMetaPixelLoaded();
    if (!loaded || !getPrivacyPreferences().advertising) return;

    initMetaPixelOnce();

    if (lastTrackedMetaPath === normalizedPath) {
      return;
    }
    lastTrackedMetaPath = normalizedPath;

    const utms = getSafeUtmDetails();
    if (!isOfficialProductionHost()) {
      recordSimulationEvent({
        provider: 'meta',
        action: 'PageView',
        path: normalizedPath,
        ...(Object.keys(utms).length > 0 ? { details: utms } : {}),
      });
      return;
    }

    if (typeof window.fbq === 'function') {
      window.fbq('track', 'PageView');
    }
  } finally {
    if (inFlightMetaPath === normalizedPath) {
      inFlightMetaPath = null;
    }
  }
}

/**
 * Dispara cuando cambia el estado de permisos desde el banner o el pie de página.
 * Devuelve true si algún proveedor que ya cargó código externo fue revocado en esta sesión.
 */
export function handleConsentChange(
  previous: PrivacyPreferencesState,
  next: PrivacyPreferencesState,
  currentNormalizedPath: string
): { revokedLoadedProvider: boolean } {
  const revokedAdvertising = previous.advertising && !next.advertising;
  const revokedAnalytics = previous.analytics && !next.analytics;

  if (revokedAdvertising) {
    lastTrackedMetaPath = null;
    inFlightMetaPath = null;
    metaInitializedInSession = false;
  }

  if (revokedAnalytics) {
    metricoolDocTracked = false;
  }

  if (next.advertising || next.analytics) {
    void syncTrackingForRoute(currentNormalizedPath);
  }

  return {
    revokedLoadedProvider:
      (revokedAdvertising && metaRealScriptInjected) ||
      (revokedAnalytics && metricoolRealScriptInjected),
  };
}

/**
 * Conversión de envío aceptado del formulario de Sesión de Claridad (`Lead`).
 * Solo se invoca tras confirmación real del servidor de formularios (`result.ok`).
 * Sin PII: únicamente etiqueta de campaña segura si existe.
 */
export async function trackClaritySessionLead(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (!getPrivacyPreferences().advertising) return;

  const loaded = await ensureMetaPixelLoaded();
  if (!loaded || !getPrivacyPreferences().advertising) return;

  initMetaPixelOnce();

  const utms = getSafeUtmDetails();
  const payloadDetails: Record<string, string | number> = {
    content_name: 'Sesión de claridad',
    value: 25,
    currency: 'USD',
    ...utms,
  };

  if (!isOfficialProductionHost()) {
    recordSimulationEvent({
      provider: 'meta',
      action: 'Lead',
      path: '/agenda/',
      details: payloadDetails,
    });
    return;
  }

  if (typeof window.fbq === 'function') {
    window.fbq('track', 'Lead', {
      content_name: 'Sesión de claridad',
      value: 25,
      currency: 'USD',
    });
  }
}

/**
 * Intención de contacto por WhatsApp al pulsar el botón para coordinar pago (`Contact`).
 * Mide la acción de clic por el usuario; nunca acredita el envío del chat ni el pago.
 */
export async function trackClarityWhatsappContact(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (!getPrivacyPreferences().advertising) return;

  const loaded = await ensureMetaPixelLoaded();
  if (!loaded || !getPrivacyPreferences().advertising) return;

  initMetaPixelOnce();

  const utms = getSafeUtmDetails();
  if (!isOfficialProductionHost()) {
    recordSimulationEvent({
      provider: 'meta',
      action: 'Contact',
      path: '/agenda/',
      details: {
        content_name: 'Sesión de claridad WhatsApp',
        ...utms,
      },
    });
    return;
  }

  if (typeof window.fbq === 'function') {
    window.fbq('track', 'Contact', {
      content_name: 'Sesión de claridad WhatsApp',
    });
  }
}
