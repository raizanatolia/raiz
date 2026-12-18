import { useEffect, useRef, useState } from 'react';
import { ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { PageId } from '../data/content';
import {
  getPrivacyPreferences,
  hasActiveFormInProgress,
  PrivacyPreferencesState,
  savePrivacyPreferences,
  subscribePrivacyPreferences,
} from '../lib/consent';
import { handleConsentChange } from '../lib/analytics';

interface PrivacyPreferencesProps {
  currentPath: string;
  onNavigate: (page: PageId) => void;
}

export default function PrivacyPreferences({
  currentPath,
  onNavigate,
}: PrivacyPreferencesProps) {
  const [prefs, setPrefs] = useState<PrivacyPreferencesState>(() => getPrivacyPreferences());
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [draftAnalytics, setDraftAnalytics] = useState(prefs.analytics);
  const [draftAdvertising, setDraftAdvertising] = useState(prefs.advertising);
  const [revocationNotice, setRevocationNotice] = useState('');
  const modalCloseBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const unsubscribe = subscribePrivacyPreferences((next) => {
      setPrefs(next);
      setDraftAnalytics(next.analytics);
      setDraftAdvertising(next.advertising);
    });

    const handleOpenRequest = () => {
      const current = getPrivacyPreferences();
      setDraftAnalytics(current.analytics);
      setDraftAdvertising(current.advertising);
      setRevocationNotice('');
      setIsConfigOpen(true);
    };

    window.addEventListener('raiz:open-privacy-preferences', handleOpenRequest);
    return () => {
      unsubscribe();
      window.removeEventListener('raiz:open-privacy-preferences', handleOpenRequest);
    };
  }, []);

  useEffect(() => {
    if (!isConfigOpen) return;

    const timer = requestAnimationFrame(() => {
      modalCloseBtnRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsConfigOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isConfigOpen]);

  const applyChoice = (next: { analytics: boolean; advertising: boolean }) => {
    const previous = getPrivacyPreferences();
    const saved = savePrivacyPreferences(next);
    setPrefs(saved);
    setDraftAnalytics(saved.analytics);
    setDraftAdvertising(saved.advertising);

    const { revokedLoadedProvider } = handleConsentChange(previous, saved, currentPath);

    if (revokedLoadedProvider) {
      if (hasActiveFormInProgress()) {
        setRevocationNotice(
          'Preferencias guardadas. Detuvimos toda medición nueva y mantuvimos tu formulario intacto para que no pierdas lo que escribiste.'
        );
        return;
      }
      window.location.reload();
      return;
    }

    setIsConfigOpen(false);
  };

  const handleOpenPolicy = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setIsConfigOpen(false);
    onNavigate('politica-de-privacidad');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Banner discreto cuando aún no hay elección registrada */}
      {!prefs.decided && !isConfigOpen && (
        <aside
          role="region"
          aria-label="Preferencias de privacidad y cookies"
          className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 sm:max-w-lg z-40 rounded-2xl bg-[#FBF8F2]/97 backdrop-blur-md border border-[#363D28]/20 shadow-[0_12px_36px_-10px_rgba(34,39,25,0.22)] p-4 sm:p-5 text-[#363D28]"
        >
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#78866A]/14 text-[#5A6836] flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="space-y-3 flex-1 min-w-0">
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-sans font-bold text-[#222719]">
                  Tu privacidad en RAÍZ
                </p>
                <p className="text-xs font-sans text-[#463F37] leading-relaxed">
                  La analítica (Metricool) y los píxeles de publicidad (Meta) están desactivados por defecto. Puedes aceptarlos, rechazarlos o configurarlos por separado sin afectar tu acceso.{' '}
                  <a
                    href="/politica-de-privacidad/"
                    onClick={handleOpenPolicy}
                    className="font-semibold text-[#363D28] underline underline-offset-2 hover:text-[#222719]"
                  >
                    Ver política
                  </a>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => applyChoice({ analytics: true, advertising: true })}
                  className="min-h-[40px] px-4 py-2 rounded-full text-xs font-sans font-bold tracking-wider uppercase bg-[#363D28] hover:bg-[#222719] text-[#F2EBDD] transition-colors cursor-pointer"
                >
                  Aceptar
                </button>
                <button
                  type="button"
                  onClick={() => applyChoice({ analytics: false, advertising: false })}
                  className="min-h-[40px] px-4 py-2 rounded-full text-xs font-sans font-bold tracking-wider uppercase border border-[#363D28]/30 text-[#363D28] hover:bg-[#EAE2D2] transition-colors cursor-pointer"
                >
                  Rechazar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRevocationNotice('');
                    setDraftAnalytics(prefs.analytics);
                    setDraftAdvertising(prefs.advertising);
                    setIsConfigOpen(true);
                  }}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-sans font-semibold text-[#463F37] hover:text-[#222719] hover:bg-[#EAE2D2]/70 transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#A18347]" aria-hidden="true" />
                  <span>Configurar</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Modal accesible de configuración granular */}
      {isConfigOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsConfigOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-5 bg-[#222719]/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-3xl bg-[#FBF8F2] border border-[#363D28]/20 shadow-2xl overflow-hidden text-[#363D28]">
            <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#363D28]/12 bg-[#F2EBDD]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#5A6836]" aria-hidden="true" />
                <h2
                  id="privacy-modal-title"
                  className="font-serif text-xl sm:text-2xl font-semibold text-[#222719]"
                >
                  Preferencias de privacidad
                </h2>
              </div>
              <button
                ref={modalCloseBtnRef}
                type="button"
                onClick={() => setIsConfigOpen(false)}
                aria-label="Cerrar preferencias de privacidad"
                className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-[#363D28] hover:bg-[#EAE2D2] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 max-h-[75dvh] overflow-y-auto">
              <p className="text-xs sm:text-sm font-sans text-[#463F37] leading-relaxed">
                Elige qué tecnologías opcionales deseas permitir. Tu acceso al sitio y a los formularios funciona igual incluso si decides rechazar ambas categorías.
              </p>

              {/* Técnico necesario (informativo) */}
              <div className="rounded-2xl bg-[#F2EBDD]/70 border border-[#363D28]/12 p-4 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-sans font-bold text-[#222719]">
                    Almacenamiento técnico necesario
                  </p>
                  <p className="text-xs font-sans text-[#463F37] leading-relaxed">
                    Guarda tu elección de privacidad y mantiene la estabilidad básica de navegación.
                  </p>
                </div>
                <span className="shrink-0 text-[11px] font-sans font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#363D28]/10 text-[#363D28]">
                  Siempre activo
                </span>
              </div>

              {/* Analítica: Metricool */}
              <div className="rounded-2xl bg-white border border-[#363D28]/15 p-4 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p id="consent-analytics-label" className="text-sm font-sans font-bold text-[#222719]">
                    Analítica (Metricool)
                  </p>
                  <p className="text-xs font-sans text-[#463F37] leading-relaxed">
                    Permite conocer estadísticas agregadas de visitas y páginas consultadas. Permanece desactivada hasta tu aceptación.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftAnalytics}
                  aria-labelledby="consent-analytics-label"
                  onClick={() => setDraftAnalytics((v) => !v)}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#363D28] ${
                    draftAnalytics ? 'bg-[#5A6836]' : 'bg-[#D6CFC2]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-xs transition-transform ${
                      draftAnalytics ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Publicidad: Meta Pixel */}
              <div className="rounded-2xl bg-white border border-[#363D28]/15 p-4 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p id="consent-advertising-label" className="text-sm font-sans font-bold text-[#222719]">
                    Publicidad (Meta Pixel)
                  </p>
                  <p className="text-xs font-sans text-[#463F37] leading-relaxed">
                    Mide campañas, páginas visitadas, envíos aceptados del formulario de sesión y clics al botón de WhatsApp sin coincidencias avanzadas ni envío de tus respuestas.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftAdvertising}
                  aria-labelledby="consent-advertising-label"
                  onClick={() => setDraftAdvertising((v) => !v)}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#363D28] ${
                    draftAdvertising ? 'bg-[#5A6836]' : 'bg-[#D6CFC2]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-xs transition-transform ${
                      draftAdvertising ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {revocationNotice && (
                <div
                  role="status"
                  className="rounded-xl bg-[#EAE2D2] border border-[#5A6836]/30 p-3.5 text-xs font-sans text-[#222719] leading-relaxed"
                >
                  {revocationNotice}
                </div>
              )}

              <p className="text-xs font-sans text-[#463F37]">
                Consulta más detalles en nuestra{' '}
                <a
                  href="/politica-de-privacidad/"
                  onClick={handleOpenPolicy}
                  className="font-semibold text-[#363D28] underline underline-offset-2 hover:text-[#222719]"
                >
                  Política de Privacidad
                </a>
                .
              </p>
            </div>

            <div className="px-5 sm:px-6 py-4 border-t border-[#363D28]/12 bg-[#F2EBDD] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyChoice({ analytics: false, advertising: false })}
                  className="min-h-[42px] px-4 py-2 rounded-full text-xs font-sans font-bold uppercase tracking-wider border border-[#363D28]/30 text-[#363D28] hover:bg-[#EAE2D2] transition-colors cursor-pointer"
                >
                  Rechazar todo
                </button>
                <button
                  type="button"
                  onClick={() => applyChoice({ analytics: true, advertising: true })}
                  className="min-h-[42px] px-4 py-2 rounded-full text-xs font-sans font-bold uppercase tracking-wider border border-[#5A6836]/40 text-[#363D28] hover:bg-[#EAE2D2] transition-colors cursor-pointer"
                >
                  Aceptar todo
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  applyChoice({ analytics: draftAnalytics, advertising: draftAdvertising })
                }
                className="min-h-[42px] px-5 py-2 rounded-full text-xs font-sans font-bold uppercase tracking-wider bg-[#363D28] hover:bg-[#222719] text-[#F2EBDD] transition-colors cursor-pointer"
              >
                Guardar preferencias
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
