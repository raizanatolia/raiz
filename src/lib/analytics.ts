/**
 * Capa desacoplada de medición de eventos para RAÍZ · Anatolia Zapata.
 * Prepara eventos compatibles con Google Tag Manager (window.dataLayer),
 * Google Analytics (gtag) y Meta Pixel (fbq) cuando existan instalados,
 * garantizando privacidad estricta (sin PII ni datos sensibles).
 */

import { extractHostUtmParams } from '../config/calendly';

export type AgendaEventName =
  | 'agenda_view'
  | 'agenda_cta_click'
  | 'agenda_calendar_loaded'
  | 'agenda_date_selected'
  | 'agenda_booking_confirmed'
  | 'agenda_external_click';

export interface AgendaEventPayload {
  cta_location?: 'hero_mobile' | 'closing_cta';
  fallback_reason?: 'error' | 'manual';
  load_state?: 'ready' | 'timeout';
}

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackAgendaEvent(
  eventName: AgendaEventName,
  details: AgendaEventPayload = {}
): void {
  if (typeof window === 'undefined') return;

  try {
    const utm = extractHostUtmParams();
    const safeMetadata: Record<string, unknown> = {
      event: eventName,
      page_path: '/agenda/',
      ...details,
      ...(utm.utmSource ? { utm_source: utm.utmSource } : {}),
      ...(utm.utmMedium ? { utm_medium: utm.utmMedium } : {}),
      ...(utm.utmCampaign ? { utm_campaign: utm.utmCampaign } : {}),
      ...(utm.utmContent ? { utm_content: utm.utmContent } : {}),
      ...(utm.utmTerm ? { utm_term: utm.utmTerm } : {}),
    };

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(safeMetadata);

    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, {
        page_path: '/agenda/',
        ...details,
      });
    }

    if (typeof window.fbq === 'function') {
      if (eventName === 'agenda_booking_confirmed') {
        window.fbq('track', 'Schedule', { content_name: 'Sesión de Claridad 30 min' });
      } else {
        window.fbq('trackCustom', eventName, { page_path: '/agenda/', ...details });
      }
    }
  } catch {
    // Nunca interrumpir la experiencia de reserva ante errores de analítica
  }
}
