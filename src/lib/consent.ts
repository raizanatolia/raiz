/**
 * Gestión granular de preferencias de privacidad y consentimiento para RAÍZ · Anatolia Zapata.
 * - Analítica (Metricool) y Publicidad (Meta Pixel) permanecen desactivadas por defecto
 *   hasta recibir una elección afirmativa explícita de la persona usuaria.
 */

export interface PrivacyPreferencesState {
  analytics: boolean;
  advertising: boolean;
  decided: boolean;
  updatedAt?: string;
}

const CONSENT_STORAGE_KEY = 'raiz_privacy_preferences_v1';

const DEFAULT_PREFERENCES: PrivacyPreferencesState = {
  analytics: false,
  advertising: false,
  decided: false,
};

let memoryFallbackPreferences: PrivacyPreferencesState = { ...DEFAULT_PREFERENCES };

type PreferencesListener = (prefs: PrivacyPreferencesState) => void;
const listeners = new Set<PreferencesListener>();

export function getPrivacyPreferences(): PrivacyPreferencesState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_PREFERENCES };
  }

  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return { ...memoryFallbackPreferences };
    const parsed = JSON.parse(raw) as Partial<PrivacyPreferencesState>;
    const normalized: PrivacyPreferencesState = {
      analytics: parsed.analytics === true,
      advertising: parsed.advertising === true,
      decided: parsed.decided === true,
      ...(typeof parsed.updatedAt === 'string' ? { updatedAt: parsed.updatedAt } : {}),
    };
    memoryFallbackPreferences = normalized;
    return normalized;
  } catch {
    return { ...memoryFallbackPreferences };
  }
}

export function savePrivacyPreferences(
  next: Pick<PrivacyPreferencesState, 'analytics' | 'advertising'>
): PrivacyPreferencesState {
  const updated: PrivacyPreferencesState = {
    analytics: next.analytics === true,
    advertising: next.advertising === true,
    decided: true,
    updatedAt: new Date().toISOString(),
  };

  memoryFallbackPreferences = updated;

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Continuar usando estado en memoria si el navegador bloquea localStorage
    }
  }

  for (const listener of listeners) {
    try {
      listener(updated);
    } catch {
      // Evitar que un suscriptor interrumpa el guardado de preferencias
    }
  }

  return updated;
}

export function subscribePrivacyPreferences(listener: PreferencesListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function openPrivacyPreferencesModal(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('raiz:open-privacy-preferences'));
}

/**
 * Detecta si existe algún formulario con datos completados en la vista actual
 * para evitar recargas bruscas que borren el avance del usuario al revocar permisos.
 */
export function hasActiveFormInProgress(): boolean {
  if (typeof document === 'undefined') return false;
  const mainEl = document.querySelector('main');
  if (!mainEl) return false;

  const textInputs = mainEl.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    'input[type="text"], input[type="email"], input[type="tel"], textarea'
  );
  for (const input of textInputs) {
    if (input.name === '_honey') continue;
    if (input.value.trim().length > 0) return true;
  }

  const checkedRadios = mainEl.querySelectorAll<HTMLInputElement>(
    'input[type="radio"]:checked, input[type="checkbox"]:checked'
  );
  if (checkedRadios.length > 0) return true;

  const selects = mainEl.querySelectorAll<HTMLSelectElement>('select');
  for (const select of selects) {
    if (select.value.trim().length > 0) return true;
  }

  return false;
}
