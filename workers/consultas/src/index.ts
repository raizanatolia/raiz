import { BrevoClientOptions, syncContactToBrevo } from './brevo';
import { NotificationClientOptions, sendPrivateInquiryNotification } from './notifications';
import {
  checkAndIncrementRateLimit,
  logOperationalEvent,
  parseAllowedOrigins,
  resolveCorsHeaders,
  sha256Hex,
  verifyTurnstileToken,
} from './security';
import {
  deriveIdempotencyKey,
  findIdempotentSubmission,
  saveSubmissionRecord,
} from './storage';
import {
  ConsultationErrorResponse,
  ConsultationSuccessResponse,
  SubmissionRecord,
  WorkerEnv,
} from './types';
import { MAX_PAYLOAD_BYTES, validateConsultationPayload } from './validation';

export interface WorkerRuntimeDependencies {
  fetchImpl?: typeof fetch;
  sleepImpl?: (ms: number) => Promise<void>;
  now?: () => Date;
  uuidGenerator?: () => string;
}

function jsonResponse(
  body: ConsultationSuccessResponse | ConsultationErrorResponse | { ok: true },
  status: number,
  headers: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...headers,
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}

async function readLimitedTextBody(
  request: Request,
  maxBytes: number
): Promise<{ ok: true; text: string } | { ok: false }> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declared = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declared) && declared > maxBytes) {
      return { ok: false };
    }
  }

  const buffer = await request.arrayBuffer();
  if (buffer.byteLength > maxBytes) {
    return { ok: false };
  }

  return {
    ok: true,
    text: new TextDecoder().decode(buffer),
  };
}

function sanitizeCspHost(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string') return 'unknown';
  const trimmed = rawUrl.trim();
  if (trimmed === 'inline' || trimmed === 'eval' || trimmed === 'data' || trimmed === 'blob') {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.origin;
  } catch {
    return 'invalid-uri';
  }
}

export async function handleConsultasRequest(
  request: Request,
  env: WorkerEnv,
  deps: WorkerRuntimeDependencies = {}
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  // Endpoint opcional de reportes CSP sin datos personales (solo directiva violada + host bloqueado)
  if (path === '/v1/csp-report') {
    if (request.method !== 'POST') {
      return new Response(null, { status: 405 });
    }
    const rawCsp = await readLimitedTextBody(request, 8192);
    if (rawCsp.ok) {
      try {
        const parsed = JSON.parse(rawCsp.text) as Record<string, unknown>;
        const reportBody =
          (parsed['csp-report'] as Record<string, unknown> | undefined) ||
          (Array.isArray(parsed) && parsed[0] && typeof parsed[0] === 'object'
            ? ((parsed[0] as Record<string, unknown>).body as Record<string, unknown> | undefined)
            : undefined) ||
          parsed;

        const directive = String(
          reportBody?.['violated-directive'] ||
            reportBody?.['effective-directive'] ||
            reportBody?.effectiveDirective ||
            'unknown'
        ).slice(0, 64);
        const blockedHost = sanitizeCspHost(
          reportBody?.['blocked-uri'] || reportBody?.blockedURL
        );

        logOperationalEvent('warn', {
          event: 'csp_violation_summary',
          code: directive,
          status: blockedHost,
        });
      } catch {
        // Ignorar reportes malformados silenciosamente
      }
    }
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  }

  if (path !== '/v1/consultas') {
    return new Response(JSON.stringify({ ok: false, message: 'Recurso no encontrado.' }), {
      status: 404,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  const allowedOrigins = parseAllowedOrigins(env.ALLOWED_ORIGINS);
  const cors = resolveCorsHeaders(request.headers.get('origin'), allowedOrigins);

  if (request.method === 'OPTIONS') {
    if (!cors.allowed) {
      return new Response(null, { status: 403, headers: cors.headers });
    }
    return new Response(null, { status: 204, headers: cors.headers });
  }

  if (!cors.allowed) {
    return jsonResponse(
      {
        ok: false,
        code: 'ORIGIN_FORBIDDEN',
        message: 'Origen no autorizado para enviar consultas.',
      },
      403,
      cors.headers
    );
  }

  if (request.method !== 'POST') {
    return jsonResponse(
      {
        ok: false,
        code: 'METHOD_NOT_ALLOWED',
        message: 'Método HTTP no permitido.',
      },
      405,
      { ...cors.headers, Allow: 'POST, OPTIONS' }
    );
  }

  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    return jsonResponse(
      {
        ok: false,
        code: 'INVALID_CONTENT_TYPE',
        message: 'El envío debe enviarse en formato application/json.',
      },
      415,
      cors.headers
    );
  }

  const bodyRead = await readLimitedTextBody(request, MAX_PAYLOAD_BYTES);
  if (!bodyRead.ok) {
    return jsonResponse(
      {
        ok: false,
        code: 'PAYLOAD_TOO_LARGE',
        message: 'La consulta supera el tamaño máximo permitido.',
      },
      413,
      cors.headers
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(bodyRead.text);
  } catch {
    return jsonResponse(
      {
        ok: false,
        code: 'INVALID_JSON',
        message: 'No pudimos leer el formato de tu solicitud.',
      },
      400,
      cors.headers
    );
  }

  const now = deps.now ? deps.now() : new Date();
  const validation = validateConsultationPayload(parsedJson, {
    defaultPrivacyVersion: env.PRIVACY_POLICY_VERSION?.trim() || '2026-10-26',
    now,
  });

  if (validation.status === 'honeypot') {
    logOperationalEvent('info', { event: 'honeypot_dropped' });
    return jsonResponse(
      {
        ok: true,
        submissionId: 'accepted',
        message: '¡Gracias por escribirnos! Hemos recibido tu consulta.',
      },
      200,
      cors.headers
    );
  }

  if (validation.status === 'error') {
    return jsonResponse(validation.error, validation.httpStatus, cors.headers);
  }

  const inquiry = validation.data;
  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  const emailHash = await sha256Hex(inquiry.email);

  const rateLimit = await checkAndIncrementRateLimit(env.CONSULTAS_KV, env, {
    ip: clientIp,
    emailHash,
    nowMs: now.getTime(),
  });

  if (!rateLimit.allowed) {
    logOperationalEvent('warn', {
      event: 'rate_limit_blocked',
      variant: inquiry.variant,
    });
    return jsonResponse(
      {
        ok: false,
        code: 'RATE_LIMITED',
        message:
          'Recibimos varias solicitudes seguidas. Por favor, espera unos minutos antes de volver a intentarlo.',
      },
      429,
      {
        ...cors.headers,
        'Retry-After': String(rateLimit.retryAfterSeconds || 900),
      }
    );
  }

  const fetchImpl = deps.fetchImpl || fetch;
  const turnstile = await verifyTurnstileToken(
    validation.turnstileToken,
    env,
    clientIp,
    fetchImpl
  );

  if (!turnstile.ok) {
    logOperationalEvent('warn', {
      event: 'turnstile_rejected',
      variant: inquiry.variant,
      code: turnstile.reason,
    });
    return jsonResponse(
      {
        ok: false,
        code: 'BOT_VERIFICATION_FAILED',
        message:
          'No pudimos validar la verificación de seguridad. Actualiza la página e inténtalo de nuevo.',
      },
      403,
      cors.headers
    );
  }

  const idempotencyKey = await deriveIdempotencyKey(
    request.headers.get('x-idempotency-key'),
    inquiry
  );

  const existingIdemp = await findIdempotentSubmission(env.CONSULTAS_KV, idempotencyKey);
  if (existingIdemp) {
    logOperationalEvent('info', {
      event: 'idempotent_hit',
      submissionId: existingIdemp.submissionId,
      variant: inquiry.variant,
    });
    return jsonResponse(
      {
        ok: true,
        submissionId: existingIdemp.submissionId,
        duplicate: true,
        message: '¡Gracias por escribirnos! Tu consulta ya había sido registrada correctamente.',
      },
      200,
      cors.headers
    );
  }

  const submissionId = deps.uuidGenerator ? deps.uuidGenerator() : crypto.randomUUID();

  const record: SubmissionRecord = {
    submissionId,
    idempotencyKey,
    receivedAtIso: inquiry.receivedAtIso,
    origin: request.headers.get('origin') || '',
    variant: inquiry.variant,
    normalizedEmail: inquiry.email,
    privacyPolicyVersion: inquiry.privacyPolicyVersion,
    marketingConsent: inquiry.marketingConsent,
    inquiry,
    notificationStatus: 'pending',
    brevoStatus: 'pending',
    brevoListIdsApplied: [],
  };

  // Persistimos el expediente completo antes de invocar proveedores externos para no perder respuestas
  await saveSubmissionRecord(env.CONSULTAS_KV, record);

  const clientOpts: BrevoClientOptions & NotificationClientOptions = {
    fetchImpl,
    ...(deps.sleepImpl ? { sleepImpl: deps.sleepImpl } : {}),
  };

  const [notificationResult, brevoResult] = await Promise.all([
    sendPrivateInquiryNotification(inquiry, submissionId, env, clientOpts),
    syncContactToBrevo(inquiry, env, clientOpts),
  ]);

  record.notificationStatus = notificationResult.status;
  record.brevoStatus = brevoResult.status;
  record.brevoListIdsApplied = brevoResult.appliedListIds;
  if (brevoResult.preservedBlacklist) {
    record.preservedBlacklist = true;
  }

  await saveSubmissionRecord(env.CONSULTAS_KV, record);

  // Si tanto KV como la notificación privada fallaran sin respaldo durable, informamos error recuperable sin revelar detalles del proveedor
  if (!env.CONSULTAS_KV && notificationResult.status === 'failed') {
    logOperationalEvent('error', {
      event: 'delivery_unavailable',
      submissionId,
      variant: inquiry.variant,
    });
    return jsonResponse(
      {
        ok: false,
        code: 'SERVICE_UNAVAILABLE',
        message:
          'No pudimos registrar tu consulta en este momento. Tus datos siguen en pantalla para que puedas intentarlo nuevamente o escribirnos por nuestros canales directos.',
      },
      503,
      cors.headers
    );
  }

  logOperationalEvent('info', {
    event: 'consultation_recorded',
    submissionId,
    variant: inquiry.variant,
    status: `${notificationResult.status}:${brevoResult.status}`,
  });

  return jsonResponse(
    {
      ok: true,
      submissionId,
      message: '¡Gracias por escribirnos! Hemos recibido tu consulta.',
    },
    200,
    cors.headers
  );
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    return handleConsultasRequest(request, env);
  },
};
