import {
  BrevoContactResponse,
  ConsultationVariant,
  NormalizedConsultation,
  WorkerEnv,
} from './types';

export interface BrevoSyncResult {
  status: 'synced' | 'skipped_unconfigured' | 'pending_retry';
  appliedListIds: number[];
  preservedBlacklist: boolean;
  attempts: number;
}

export interface BrevoClientOptions {
  fetchImpl?: typeof fetch;
  sleepImpl?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

const BREVO_BASE_URL = 'https://api.brevo.com/v3';
const DEFAULT_SLEEP = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function parsePositiveListId(raw?: string): number | null {
  if (!raw) return null;
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

export function getForbiddenListIds(env: WorkerEnv): Set<number> {
  // Lista 3 está reservada exclusivamente para Zite y el flujo de Mapa RAÍZ; nunca debe añadirse ni quitarse
  const forbidden = new Set<number>([3]);
  const extra = env.BREVO_FORBIDDEN_LIST_IDS || '';
  for (const part of extra.split(',')) {
    const num = parsePositiveListId(part);
    if (num !== null) forbidden.add(num);
  }
  return forbidden;
}

export function resolveOperationalListId(
  variant: ConsultationVariant,
  env: WorkerEnv
): number | null {
  switch (variant) {
    case 'persona':
      return parsePositiveListId(env.BREVO_LIST_PERSONAS);
    case 'organizacion':
      return parsePositiveListId(env.BREVO_LIST_ORGANIZACIONES);
    case 'viaje':
      return parsePositiveListId(env.BREVO_LIST_VIAJE);
    case 'contacto':
      return parsePositiveListId(env.BREVO_LIST_CONTACTO);
    case 'claridad':
      return parsePositiveListId(env.BREVO_LIST_CLARIDAD);
  }
}

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  options: Required<BrevoClientOptions>
): Promise<{ response: Response; attempts: number }> {
  let attempt = 0;
  const maxRetries = 2;

  while (true) {
    attempt += 1;
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), options.timeoutMs);

    try {
      const response = await options.fetchImpl(url, {
        ...init,
        signal: controller.signal,
      });

      if ((response.status === 429 || response.status >= 500) && attempt <= maxRetries) {
        await options.sleepImpl(attempt * 250);
        continue;
      }

      return { response, attempts: attempt };
    } catch (err) {
      if (attempt <= maxRetries) {
        await options.sleepImpl(attempt * 250);
        continue;
      }
      throw err;
    } finally {
      clearTimeout(timerId);
    }
  }
}

/**
 * Sincroniza únicamente metadatos operativos mínimos en Brevo.
 * - NUNCA escribe texto abierto, notas, respuestas de Sesión de Claridad, rango de inversión ni teléfono.
 * - NUNCA toca (añade o elimina) la Lista 3 reservada a Zite.
 * - NUNCA reactiva marketing ni desbloquea a contactos con emailBlacklisted === true.
 */
export async function syncContactToBrevo(
  inquiry: NormalizedConsultation,
  env: WorkerEnv,
  clientOptions: BrevoClientOptions = {}
): Promise<BrevoSyncResult> {
  const apiKey = env.BREVO_API_KEY?.trim();
  if (!apiKey) {
    return {
      status: 'skipped_unconfigured',
      appliedListIds: [],
      preservedBlacklist: false,
      attempts: 0,
    };
  }

  const opts: Required<BrevoClientOptions> = {
    fetchImpl: clientOptions.fetchImpl || fetch,
    sleepImpl: clientOptions.sleepImpl || DEFAULT_SLEEP,
    timeoutMs: clientOptions.timeoutMs ?? 8000,
  };

  const headers: Record<string, string> = {
    'api-key': apiKey,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  const forbiddenListIds = getForbiddenListIds(env);
  let totalAttempts = 0;
  let existingContact: BrevoContactResponse | null = null;

  try {
    const getResp = await fetchWithRetry(
      `${BREVO_BASE_URL}/contacts/${encodeURIComponent(inquiry.email)}`,
      { method: 'GET', headers },
      opts
    );
    totalAttempts += getResp.attempts;

    if (getResp.response.ok) {
      existingContact = (await getResp.response.json()) as BrevoContactResponse;
    } else if (getResp.response.status !== 404) {
      return {
        status: 'pending_retry',
        appliedListIds: [],
        preservedBlacklist: false,
        attempts: totalAttempts,
      };
    }

    const isBlacklisted = existingContact?.emailBlacklisted === true;

    const targetListIds = new Set<number>();
    const variantListId = resolveOperationalListId(inquiry.variant, env);
    if (variantListId !== null && !forbiddenListIds.has(variantListId)) {
      targetListIds.add(variantListId);
    }

    // Solo agregar a lista de marketing si la visitante marcó explícitamente la casilla y no está desuscrita
    const marketingListId = parsePositiveListId(env.BREVO_LIST_MARKETING);
    if (
      inquiry.marketingConsent === true &&
      !isBlacklisted &&
      marketingListId !== null &&
      !forbiddenListIds.has(marketingListId)
    ) {
      targetListIds.add(marketingListId);
    }

    const attributes: Record<string, string | boolean> = {
      NOMBRE: inquiry.name.slice(0, 120),
      ORIGEN_WEB: inquiry.originPage.slice(0, 120),
      ULTIMA_CONSULTA_TIPO: inquiry.variant,
      ULTIMA_CONSULTA_AT: inquiry.receivedAtIso,
      PRIVACY_VERSION: inquiry.privacyPolicyVersion,
    };

    if (inquiry.organization) {
      attributes.EMPRESA_ORGANIZACION = inquiry.organization.slice(0, 140);
    }
    if (inquiry.utms.utm_source) {
      attributes.UTM_SOURCE = inquiry.utms.utm_source;
    }
    if (inquiry.utms.utm_medium) {
      attributes.UTM_MEDIUM = inquiry.utms.utm_medium;
    }
    if (inquiry.utms.utm_campaign) {
      attributes.UTM_CAMPAIGN = inquiry.utms.utm_campaign;
    }

    if (inquiry.marketingConsent && !isBlacklisted) {
      attributes.MARKETING_OPT_IN = true;
      attributes.MARKETING_OPT_IN_AT = inquiry.receivedAtIso;
    }

    const appliedListIds = Array.from(targetListIds);

    const body: Record<string, unknown> = {
      email: inquiry.email,
      attributes,
      updateEnabled: true,
    };

    if (appliedListIds.length > 0) {
      body.listIds = appliedListIds;
    }
    if (isBlacklisted) {
      body.emailBlacklisted = true;
    }

    const upsertResp = await fetchWithRetry(
      `${BREVO_BASE_URL}/contacts`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      },
      opts
    );
    totalAttempts += upsertResp.attempts;

    if (!upsertResp.response.ok) {
      return {
        status: 'pending_retry',
        appliedListIds: [],
        preservedBlacklist: isBlacklisted,
        attempts: totalAttempts,
      };
    }

    return {
      status: 'synced',
      appliedListIds,
      preservedBlacklist: isBlacklisted,
      attempts: totalAttempts,
    };
  } catch {
    return {
      status: 'pending_retry',
      appliedListIds: [],
      preservedBlacklist: existingContact?.emailBlacklisted === true,
      attempts: totalAttempts,
    };
  }
}
