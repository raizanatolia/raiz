import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ShieldCheck, CheckCircle2, RefreshCw } from 'lucide-react';
import { ConsultationVariant, getTurnstileSiteKey } from '../config/forms';
import { isOfficialProductionHost } from '../lib/analytics';

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileRenderOptions {
  sitekey: string;
  action?: string;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact' | 'flexible';
  language?: string;
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let turnstileScriptPromise: Promise<TurnstileApi | null> | null = null;

function loadTurnstileApi(): Promise<TurnstileApi | null> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null);
  }
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }
  if (turnstileScriptPromise) {
    return turnstileScriptPromise;
  }

  turnstileScriptPromise = new Promise<TurnstileApi | null>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src^="${TURNSTILE_SCRIPT_SRC}"]`
    );

    const checkReady = () => {
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        turnstileScriptPromise = null;
        resolve(null);
      }
    };

    if (existing) {
      if (window.turnstile) {
        resolve(window.turnstile);
        return;
      }
      existing.addEventListener('load', checkReady, { once: true });
      existing.addEventListener(
        'error',
        () => {
          turnstileScriptPromise = null;
          resolve(null);
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.referrerPolicy = 'no-referrer';
    script.addEventListener('load', checkReady, { once: true });
    script.addEventListener(
      'error',
      () => {
        turnstileScriptPromise = null;
        resolve(null);
      },
      { once: true }
    );
    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}

interface TurnstileWidgetProps {
  form: ConsultationVariant;
  token: string;
  onTokenChange: (token: string) => void;
  resetSignal: number;
  disabled?: boolean;
  error?: string;
}

export default function TurnstileWidget({
  form,
  token,
  onTokenChange,
  resetSignal,
  disabled = false,
  error,
}: TurnstileWidgetProps) {
  const isProdHost = isOfficialProductionHost();
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  onTokenChangeRef.current = onTokenChange;

  const [widgetLoadError, setWidgetLoadError] = useState(false);
  const previewCheckId = useId();

  const issuePreviewMockToken = useCallback(() => {
    const suffix = Math.random().toString(36).slice(2, 10);
    onTokenChangeRef.current(`preview-mock-turnstile-${form}-${suffix}`);
  }, [form]);

  // Reset controlado en cada reintento / error del servidor
  useEffect(() => {
    if (resetSignal === 0) return;
    onTokenChangeRef.current('');
    if (isProdHost && widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // Ignorar si el widget ya fue desmontado
      }
    }
  }, [resetSignal, isProdHost]);

  // Render explícito de Cloudflare Turnstile únicamente en el dominio oficial de producción
  useEffect(() => {
    if (!isProdHost) {
      return;
    }

    let cancelled = false;

    void loadTurnstileApi().then((api) => {
      if (cancelled || !containerRef.current) return;
      if (!api) {
        setWidgetLoadError(true);
        return;
      }

      setWidgetLoadError(false);
      const compactViewport = typeof window !== 'undefined' && window.innerWidth < 390;

      const renderedId = api.render(containerRef.current, {
        sitekey: getTurnstileSiteKey(),
        action: `consulta_${form}`,
        theme: 'light',
        size: compactViewport ? 'compact' : 'flexible',
        language: 'es',
        callback: (issuedToken: string) => {
          onTokenChangeRef.current(issuedToken);
        },
        'expired-callback': () => {
          onTokenChangeRef.current('');
        },
        'error-callback': () => {
          onTokenChangeRef.current('');
        },
      });

      widgetIdRef.current = renderedId;
    });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignorar errores de desmontaje si el nodo ya no existe
        }
      }
      widgetIdRef.current = null;
    };
  }, [isProdHost, form]);

  // Modo vista previa / desarrollo aislado: evita bloqueos por dominio no permitido sin debilitar producción
  if (!isProdHost) {
    const isVerified = Boolean(token);
    return (
      <div className="space-y-1.5">
        <div
          data-turnstile-preview="true"
          data-turnstile-action={`consulta_${form}`}
          className={`rounded-xl border px-3.5 py-3 flex items-center justify-between gap-3 transition-colors ${
            error && !isVerified
              ? 'bg-[#FFF6F4] border-red-500/70'
              : 'bg-[#FAF7F2] border-[#363D28]/20'
          }`}
        >
          <label
            htmlFor={previewCheckId}
            className="flex items-center gap-3 cursor-pointer select-none min-w-0 flex-1"
          >
            <input
              id={previewCheckId}
              type="checkbox"
              checked={isVerified}
              disabled={disabled}
              onChange={(e) => {
                if (e.target.checked) {
                  issuePreviewMockToken();
                } else {
                  onTokenChange('');
                }
              }}
              className="h-4 w-4 rounded border-[#363D28]/35 accent-[#5A6836] shrink-0 cursor-pointer"
            />
            <span className="text-xs sm:text-[13px] font-sans text-[#222719] leading-snug">
              {isVerified ? 'Verificación completada (vista previa)' : 'Confirmar verificación de seguridad'}
            </span>
          </label>
          <span className="inline-flex items-center gap-1 text-[11px] font-sans text-[#463F37]/80 shrink-0">
            {isVerified ? (
              <CheckCircle2 className="w-4 h-4 text-[#5A6836]" aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-[#7A5F2B]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Turnstile (simulado)</span>
          </span>
        </div>
        {error && !isVerified && (
          <p role="alert" className="text-xs text-red-700 font-sans">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        data-turnstile-action={`consulta_${form}`}
        className="w-full min-h-[65px] max-w-full overflow-hidden flex items-center"
      />
      {widgetLoadError && (
        <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 flex items-center justify-between gap-2 text-xs text-[#222918]">
          <span>No pudimos cargar la verificación de seguridad.</span>
          <button
            type="button"
            onClick={() => {
              setWidgetLoadError(false);
              turnstileScriptPromise = null;
              void loadTurnstileApi();
            }}
            className="inline-flex items-center gap-1 font-semibold underline shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reintentar</span>
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-xs text-red-700 font-sans">
          {error}
        </p>
      )}
    </div>
  );
}
