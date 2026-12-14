import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Calendar, ExternalLink, RefreshCw, AlertCircle } from 'lucide-react';
import {
  CALENDLY_CONFIG,
  buildCalendlyEmbedUrl,
  buildCalendlyFallbackUrl,
  extractHostUtmParams,
} from '../config/calendly';

declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (options: {
        url: string;
        parentElement: HTMLElement;
        resize?: boolean;
        utm?: {
          utmCampaign?: string;
          utmSource?: string;
          utmMedium?: string;
          utmContent?: string;
          utmTerm?: string;
        };
      }) => void;
    };
  }
}

let calendlyScriptPromise: Promise<void> | null = null;

/**
 * Carga asíncrona y única del script oficial de Calendly.
 * Evita duplicados al navegar entre rutas o bajo React StrictMode.
 */
function loadCalendlyScript(): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Calendly solo se inicializa en navegador.'));
  }

  if (window.Calendly && typeof window.Calendly.initInlineWidget === 'function') {
    return Promise.resolve();
  }

  if (calendlyScriptPromise) {
    return calendlyScriptPromise;
  }

  calendlyScriptPromise = new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[data-calendly-widget="true"], script[src="${CALENDLY_CONFIG.widgetScriptUrl}"]`
    );

    if (existingScript) {
      if (window.Calendly && typeof window.Calendly.initInlineWidget === 'function') {
        resolve();
        return;
      }
      const onLoad = () => {
        existingScript.removeEventListener('load', onLoad);
        existingScript.removeEventListener('error', onError);
        resolve();
      };
      const onError = () => {
        existingScript.removeEventListener('load', onLoad);
        existingScript.removeEventListener('error', onError);
        calendlyScriptPromise = null;
        reject(new Error('No se pudo cargar el script oficial de Calendly.'));
      };
      existingScript.addEventListener('load', onLoad);
      existingScript.addEventListener('error', onError);
      return;
    }

    const script = document.createElement('script');
    script.src = CALENDLY_CONFIG.widgetScriptUrl;
    script.async = true;
    script.setAttribute('data-calendly-widget', 'true');

    script.onload = () => {
      if (window.Calendly && typeof window.Calendly.initInlineWidget === 'function') {
        resolve();
      } else {
        calendlyScriptPromise = null;
        reject(new Error('Calendly no quedó disponible después de cargar el script.'));
      }
    };

    script.onerror = () => {
      calendlyScriptPromise = null;
      script.remove();
      reject(new Error('Error de red al cargar Calendly.'));
    };

    document.body.appendChild(script);
  });

  return calendlyScriptPromise;
}

interface CalendlyEmbedProps {
  onCalendarLoaded?: () => void;
  onDateSelected?: () => void;
  onBookingConfirmed?: () => void;
  onExternalClick?: (reason: 'error' | 'manual') => void;
}

export default function CalendlyEmbed({
  onCalendarLoaded,
  onDateSelected,
  onBookingConfirmed,
  onExternalClick,
}: CalendlyEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasReportedLoadRef = useRef(false);
  const hasBookedRef = useRef(false);

  const onCalendarLoadedRef = useRef(onCalendarLoaded);
  const onDateSelectedRef = useRef(onDateSelected);
  const onBookingConfirmedRef = useRef(onBookingConfirmed);

  useEffect(() => {
    onCalendarLoadedRef.current = onCalendarLoaded;
    onDateSelectedRef.current = onDateSelected;
    onBookingConfirmedRef.current = onBookingConfirmed;
  }, [onCalendarLoaded, onDateSelected, onBookingConfirmed]);

  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  const fallbackUrl = useMemo(() => buildCalendlyFallbackUrl(), []);

  const markCalendarReady = useCallback(() => {
    setIsLoaded(true);
    setHasError(false);
    if (!hasReportedLoadRef.current) {
      hasReportedLoadRef.current = true;
      onCalendarLoadedRef.current?.();
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let isCancelled = false;
    let timeoutId: number | undefined;
    let loadedIframe: HTMLIFrameElement | null = null;
    let onIframeLoad: (() => void) | null = null;

    setIsLoaded(false);
    setHasError(false);
    hasReportedLoadRef.current = false;

    const handlePostMessage = (event: MessageEvent) => {
      if (event.origin !== CALENDLY_CONFIG.allowedOrigin) return;

      const data = event.data as { event?: unknown } | null;
      if (!data || typeof data !== 'object' || typeof data.event !== 'string') return;
      if (!data.event.startsWith('calendly.')) return;

      const iframe = containerRef.current?.querySelector('iframe');
      if (!iframe || (iframe.contentWindow && event.source !== iframe.contentWindow)) {
        return;
      }

      if (
        data.event === 'calendly.profile_page_viewed' ||
        data.event === 'calendly.event_type_viewed' ||
        data.event === 'calendly.page_height'
      ) {
        if (timeoutId !== undefined) window.clearTimeout(timeoutId);
        markCalendarReady();
      } else if (data.event === 'calendly.date_and_time_selected') {
        onDateSelectedRef.current?.();
      } else if (data.event === 'calendly.event_scheduled') {
        if (!hasBookedRef.current) {
          hasBookedRef.current = true;
          onBookingConfirmedRef.current?.();
        }
      }
    };

    window.addEventListener('message', handlePostMessage);

    timeoutId = window.setTimeout(() => {
      if (!isCancelled && !hasReportedLoadRef.current) {
        setHasError(true);
      }
    }, CALENDLY_CONFIG.loadTimeoutMs);

    const mountContainer = containerRef.current;

    loadCalendlyScript()
      .then(() => {
        if (isCancelled || !mountContainer || !window.Calendly) return;

        // Limpia cualquier instancia previa antes de inicializar (seguro para StrictMode)
        mountContainer.replaceChildren();

        const hostElement = document.createElement('div');
        hostElement.className = 'w-full min-h-[680px] sm:min-h-[700px]';
        hostElement.style.minHeight = '700px';
        mountContainer.appendChild(hostElement);

        const embedUrl = buildCalendlyEmbedUrl();
        const utm = extractHostUtmParams();

        window.Calendly.initInlineWidget({
          url: embedUrl,
          parentElement: hostElement,
          resize: true,
          ...(Object.keys(utm).length > 0 ? { utm } : {}),
        });

        loadedIframe = hostElement.querySelector('iframe');
        if (loadedIframe) {
          loadedIframe.setAttribute('title', 'Agendar Sesión de Claridad de 30 minutos con Anatolia Zapata');
          onIframeLoad = () => {
            if (!isCancelled) {
              if (timeoutId !== undefined) window.clearTimeout(timeoutId);
              markCalendarReady();
            }
          };
          loadedIframe.addEventListener('load', onIframeLoad, { once: true });
        }
      })
      .catch(() => {
        if (!isCancelled) {
          if (timeoutId !== undefined) window.clearTimeout(timeoutId);
          setHasError(true);
        }
      });

    return () => {
      isCancelled = true;
      window.removeEventListener('message', handlePostMessage);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      if (loadedIframe && onIframeLoad) {
        loadedIframe.removeEventListener('load', onIframeLoad);
      }
      if (mountContainer) {
        mountContainer.replaceChildren();
      }
    };
  }, [markCalendarReady, retryToken]);

  return (
    <div className="relative w-full max-w-full overflow-x-hidden">
      {/* Estado de carga elegante en marfil y salvia */}
      {!isLoaded && !hasError && (
        <div
          aria-busy="true"
          aria-live="polite"
          className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#FBF8F2] px-6 py-12 text-center rounded-xl transition-opacity duration-300"
        >
          <div className="w-12 h-12 rounded-full bg-[#78866A]/12 border border-[#78866A]/25 flex items-center justify-center mb-5">
            <Calendar className="w-5 h-5 text-[#5A6836] animate-pulse" aria-hidden="true" />
          </div>
          <p className="font-serif italic text-xl sm:text-2xl text-[#363D28] mb-2">
            Preparando los horarios disponibles...
          </p>
          <p className="font-sans text-xs sm:text-sm text-[#463F37]/75 max-w-xs leading-relaxed mb-7">
            Estamos conectando con la agenda de Anatolia Zapata. Tomará solo unos segundos.
          </p>

          {/* Esqueleto visual sutil reservando la cadencia del calendario */}
          <div className="w-full max-w-md space-y-3" aria-hidden="true">
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 7 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-8 rounded-md bg-[#EAE2D2]/70 animate-pulse"
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="h-10 rounded-lg bg-[#78866A]/10 animate-pulse" />
              <div className="h-10 rounded-lg bg-[#78866A]/10 animate-pulse" />
              <div className="h-10 rounded-lg bg-[#EAE2D2]/60 animate-pulse" />
              <div className="h-10 rounded-lg bg-[#EAE2D2]/60 animate-pulse" />
            </div>
          </div>
        </div>
      )}

      {/* Estado de respaldo si Calendly tarda demasiado o se bloquea en la red del visitante */}
      {hasError && (
        <div
          role="status"
          className="relative z-20 flex flex-col items-center justify-center min-h-[420px] px-5 py-12 text-center bg-[#FBF8F2] rounded-xl border border-[#363D28]/10"
        >
          <div className="w-12 h-12 rounded-full bg-[#A18347]/12 text-[#A18347] flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="font-sans font-bold text-lg sm:text-xl text-[#363D28] mb-2">
            La agenda está tardando en mostrarse aquí
          </h3>
          <p className="font-sans text-sm text-[#463F37]/85 max-w-md leading-relaxed mb-6">
            Es posible que algún bloqueador de cookies o la conexión esté impidiendo cargar el calendario embebido. Puedes abrir la agenda directamente en una pestaña nueva para elegir tu horario sin inconvenientes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md">
            <a
              href={fallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onExternalClick?.('error')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-sans font-bold uppercase tracking-wider bg-[#363D28] text-[#F2EBDD] hover:bg-[#222719] transition-colors shadow-xs whitespace-nowrap"
            >
              <span>Abrir calendario en una nueva pestaña</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setRetryToken((prev) => prev + 1)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full text-xs font-sans font-semibold uppercase tracking-wider border border-[#363D28]/25 text-[#363D28] hover:bg-[#EAE2D2]/60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Reintentar carga</span>
            </button>
          </div>
        </div>
      )}

      {/* Contenedor oficial donde Calendly inyecta su iframe con resize: true */}
      <div
        ref={containerRef}
        className={`w-full min-h-[680px] sm:min-h-[700px] transition-opacity duration-300 ${
          hasError ? 'hidden' : isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
