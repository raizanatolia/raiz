import { KVStoreLike, WorkerEnv } from './types';

export function parseAllowedOrigins(raw?: string): Set<string> {
  const source = raw?.trim() || 'https://anatoliazapata.com,https://www.anatoliazapata.com';
  return new Set(
    source
      .split(',')
      .map((item) => item.trim().replace(/\/+$/, '').toLowerCase())
      .filter(Boolean)
  );
}

export function resolveCorsHeaders(
  originHeader: string | null,
  allowedOrigins: Set<string>
): { allowed: boolean; headers: Record<string, string> } {
  const normalizedOrigin = originHeader ? originHeader.trim().replace(/\/+$/, '').toLowerCase() : '';
  const allowed = Boolean(normalizedOrigin && allowedOrigins.has(normalizedOrigin));

  const baseHeaders: Record<string, string> = {
    Vary: 'Origin',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };

  if (!allowed || !originHeader) {
    return { allowed: false, headers: baseHeaders };
  }

  return {
    allowed: true,
    headers: {
      ...baseHeaders,
      'Access-Control-Allow-Origin': originHeader.trim().replace(/\/+$/, ''),
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Idempotency-Key',
      'Access-Control-Max-Age': '86400',
    },
  };
}

export async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 32);
}

export async function checkAndIncrementRateLimit(
  store: KVStoreLike | undefined,
  env: WorkerEnv,
  params: { ip: string; emailHash?: string; nowMs?: number }
): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  if (!store) {
    return { allowed: true };
  }

  const windowSeconds = Math.max(60, Number.parseInt(env.RATE_LIMIT_WINDOW_SECONDS || '900', 10) || 900);
  const maxPerIp = Math.max(1, Number.parseInt(env.RATE_LIMIT_MAX_PER_IP || '8', 10) || 8);
  const maxPerEmail = Math.max(1, Number.parseInt(env.RATE_LIMIT_MAX_PER_EMAIL || '4', 10) || 4);

  const nowSeconds = Math.floor((params.nowMs ?? Date.now()) / 1000);
  const bucket = Math.floor(nowSeconds / windowSeconds);

  const ipHash = await sha256Hex(params.ip || 'unknown');
  const ipKey = `rl:ip:${ipHash}:${bucket}`;
  const currentIpCount = Number.parseInt((await store.get(ipKey)) || '0', 10) || 0;

  if (currentIpCount >= maxPerIp) {
    return { allowed: false, retryAfterSeconds: windowSeconds };
  }

  if (params.emailHash) {
    const emailKey = `rl:em:${params.emailHash}:${bucket}`;
    const currentEmailCount = Number.parseInt((await store.get(emailKey)) || '0', 10) || 0;
    if (currentEmailCount >= maxPerEmail) {
      return { allowed: false, retryAfterSeconds: windowSeconds };
    }
    await store.put(emailKey, String(currentEmailCount + 1), {
      expirationTtl: windowSeconds + 60,
    });
  }

  await store.put(ipKey, String(currentIpCount + 1), {
    expirationTtl: windowSeconds + 60,
  });

  return { allowed: true };
}

export async function verifyTurnstileToken(
  token: string | undefined,
  env: WorkerEnv,
  clientIp: string,
  fetchImpl: typeof fetch = fetch
): Promise<{ ok: boolean; reason?: string }> {
  const requireTurnstile = env.REQUIRE_TURNSTILE !== 'false';
  if (!requireTurnstile) {
    return { ok: true };
  }

  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: false, reason: 'turnstile_secret_missing' };
  }

  if (!token) {
    return { ok: false, reason: 'turnstile_token_missing' };
  }

  const form = new URLSearchParams();
  form.set('secret', secret);
  form.set('response', token);
  if (clientIp && clientIp !== 'unknown') {
    form.set('remoteip', clientIp);
  }

  try {
    const resp = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });

    if (!resp.ok) {
      return { ok: false, reason: `turnstile_http_${resp.status}` };
    }

    const result = (await resp.json()) as {
      success?: boolean;
      hostname?: string;
    };

    if (result.success !== true) {
      return { ok: false, reason: 'turnstile_rejected' };
    }

    const expectedHost = env.TURNSTILE_EXPECTED_HOSTNAME?.trim().toLowerCase();
    if (expectedHost && result.hostname) {
      const actualHost = result.hostname.trim().toLowerCase();
      if (actualHost !== expectedHost && actualHost !== `www.${expectedHost}`) {
        return { ok: false, reason: 'turnstile_hostname_mismatch' };
      }
    }

    return { ok: true };
  } catch {
    return { ok: false, reason: 'turnstile_network_error' };
  }
}

export function logOperationalEvent(
  level: 'info' | 'warn' | 'error',
  details: {
    event: string;
    submissionId?: string;
    variant?: string;
    status?: string | number;
    code?: string;
  }
): void {
  // Estrictamente libre de PII: nunca incluye correo, nombre, teléfono, notas ni respuestas
  const entry = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    ...details,
  });
  if (level === 'error') {
    console.error(entry);
  } else if (level === 'warn') {
    console.warn(entry);
  } else {
    console.info(entry);
  }
}
