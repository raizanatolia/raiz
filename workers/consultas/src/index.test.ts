import assert from 'node:assert/strict';
import test from 'node:test';
import { handleConsultasRequest } from './index';
import { InMemoryKVStore } from './storage';
import { SubmissionRecord, WorkerEnv } from './types';

function createBaseEnv(overrides: Partial<WorkerEnv> = {}): WorkerEnv {
  return {
    CONSULTAS_KV: new InMemoryKVStore(),
    ALLOWED_ORIGINS: 'https://anatoliazapata.com,https://www.anatoliazapata.com',
    PRIVACY_POLICY_VERSION: '2026-10-26',
    COMMERCIAL_TO_EMAIL: 'raiz@anatoliazapata.com',
    NOTIFICATION_FROM_EMAIL: 'raiz@anatoliazapata.com',
    BREVO_API_KEY: 'test-worker-brevo-key',
    BREVO_FORBIDDEN_LIST_IDS: '3',
    BREVO_LIST_PERSONAS: '11',
    BREVO_LIST_ORGANIZACIONES: '12',
    BREVO_LIST_VIAJE: '13',
    BREVO_LIST_CONTACTO: '14',
    BREVO_LIST_CLARIDAD: '15',
    BREVO_LIST_MARKETING: '16',
    REQUIRE_TURNSTILE: 'true',
    TURNSTILE_SECRET_KEY: 'test-turnstile-secret',
    TURNSTILE_EXPECTED_HOSTNAME: 'anatoliazapata.com',
    RATE_LIMIT_WINDOW_SECONDS: '900',
    RATE_LIMIT_MAX_PER_IP: '8',
    RATE_LIMIT_MAX_PER_EMAIL: '4',
    ...overrides,
  };
}

interface RecordedCall {
  url: string;
  method: string;
  body?: unknown;
}

function createMockFetch(options: {
  turnstileSuccess?: boolean;
  existingContact?: { status: number; body?: unknown };
  upsertStatuses?: number[];
  smtpStatuses?: number[];
} = {}) {
  const calls: RecordedCall[] = [];
  let upsertCallCount = 0;
  let smtpCallCount = 0;

  const fetchImpl: typeof fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.toString();
    const method = (init?.method || 'GET').toUpperCase();
    let parsedBody: unknown;
    if (typeof init?.body === 'string') {
      try {
        parsedBody = JSON.parse(init.body);
      } catch {
        parsedBody = init.body;
      }
    }

    calls.push({ url, method, body: parsedBody });

    if (url.includes('turnstile/v0/siteverify')) {
      return new Response(
        JSON.stringify({
          success: options.turnstileSuccess ?? true,
          hostname: 'anatoliazapata.com',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (url.startsWith('https://api.brevo.com/v3/contacts/') && method === 'GET') {
      const status = options.existingContact?.status ?? 404;
      const body = options.existingContact?.body ?? { message: 'Contact not found' };
      return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url === 'https://api.brevo.com/v3/contacts' && method === 'POST') {
      const list = options.upsertStatuses || [201];
      const status = list[Math.min(upsertCallCount, list.length - 1)] ?? 201;
      upsertCallCount += 1;
      if (status >= 400) {
        return new Response(JSON.stringify({ message: 'Internal Brevo provider text secret-leak' }), {
          status,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ id: 901 }), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url === 'https://api.brevo.com/v3/smtp/email' && method === 'POST') {
      const list = options.smtpStatuses || [201];
      const status = list[Math.min(smtpCallCount, list.length - 1)] ?? 201;
      smtpCallCount += 1;
      if (status >= 400) {
        return new Response(JSON.stringify({ message: 'SMTP temporary outage' }), {
          status,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ messageId: '<msg-1@brevo>' }), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response('Not found', { status: 404 });
  };

  return { fetchImpl, calls };
}

function makeConsultasRequest(
  payload: unknown,
  options: {
    origin?: string;
    method?: string;
    contentType?: string;
    ip?: string;
    idempotencyKey?: string;
  } = {}
): Request {
  const headers = new Headers();
  if (options.origin !== undefined) {
    if (options.origin !== '') headers.set('Origin', options.origin);
  } else {
    headers.set('Origin', 'https://anatoliazapata.com');
  }
  headers.set('Content-Type', options.contentType ?? 'application/json');
  headers.set('cf-connecting-ip', options.ip ?? '203.0.113.10');
  if (options.idempotencyKey) {
    headers.set('X-Idempotency-Key', options.idempotencyKey);
  }

  return new Request('https://api.anatoliazapata.com/v1/consultas', {
    method: options.method || 'POST',
    headers,
    body: typeof payload === 'string' ? payload : JSON.stringify(payload),
  });
}

test('CORS: OPTIONS permitido retorna 204 y origen no autorizado retorna 403 sin ACAO', async () => {
  const env = createBaseEnv();
  const okOptions = await handleConsultasRequest(
    new Request('https://api.anatoliazapata.com/v1/consultas', {
      method: 'OPTIONS',
      headers: { Origin: 'https://anatoliazapata.com' },
    }),
    env
  );
  assert.equal(okOptions.status, 204);
  assert.equal(okOptions.headers.get('Access-Control-Allow-Origin'), 'https://anatoliazapata.com');

  const badOptions = await handleConsultasRequest(
    new Request('https://api.anatoliazapata.com/v1/consultas', {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example.com' },
    }),
    env
  );
  assert.equal(badOptions.status, 403);
  assert.equal(badOptions.headers.get('Access-Control-Allow-Origin'), null);

  const badPost = await handleConsultasRequest(
    makeConsultasRequest({ variant: 'persona' }, { origin: 'https://evil.example.com' }),
    env
  );
  assert.equal(badPost.status, 403);
});

test('Rechaza Content-Type inválido, tamaño excesivo y campos privilegiados del cliente', async () => {
  const env = createBaseEnv();

  const wrongCt = await handleConsultasRequest(
    makeConsultasRequest('{}', { contentType: 'text/plain' }),
    env
  );
  assert.equal(wrongCt.status, 415);

  const huge = await handleConsultasRequest(
    makeConsultasRequest({
      variant: 'contacto',
      inquiryType: 'persona',
      name: 'Maria',
      email: 'maria@example.com',
      notes: 'x'.repeat(20000),
      privacyConsent: true,
    }),
    env
  );
  assert.equal(huge.status, 413);

  const forbiddenKey = await handleConsultasRequest(
    makeConsultasRequest({
      variant: 'persona',
      name: 'Maria',
      email: 'maria@example.com',
      selection: 'Conocer Viaje RAÍZ',
      privacyConsent: true,
      listIds: [3],
      turnstileToken: 'tok-123',
    }),
    env
  );
  assert.equal(forbiddenKey.status, 400);
  const forbiddenBody = (await forbiddenKey.json()) as { code: string };
  assert.equal(forbiddenBody.code, 'FORBIDDEN_FIELD');
});

test('Honeypot activado descarta silenciosamente sin tocar Brevo ni notificaciones', async () => {
  const env = createBaseEnv();
  const { fetchImpl, calls } = createMockFetch();

  const resp = await handleConsultasRequest(
    makeConsultasRequest({
      variant: 'persona',
      name: 'Bot Spammer',
      email: 'bot@example.com',
      selection: 'Conocer Viaje RAÍZ',
      privacyConsent: true,
      _honey: 'https://spam.invalid',
      turnstileToken: 'tok',
    }),
    env,
    { fetchImpl }
  );

  assert.equal(resp.status, 200);
  assert.equal(calls.length, 0);
});

test('Turnstile rechazado bloquea la solicitud con 403', async () => {
  const env = createBaseEnv();
  const { fetchImpl } = createMockFetch({ turnstileSuccess: false });

  const resp = await handleConsultasRequest(
    makeConsultasRequest({
      variant: 'viaje',
      name: 'Lucía Paredes',
      email: 'lucia@example.com',
      notes: 'Quiero empezar Viaje RAÍZ en noviembre.',
      privacyConsent: true,
      turnstileToken: 'bad-token',
    }),
    env,
    { fetchImpl }
  );

  assert.equal(resp.status, 403);
  const json = (await resp.json()) as { code: string };
  assert.equal(json.code, 'BOT_VERIFICATION_FAILED');
});

test('Rate limiting bloquea exceso de solicitudes por correo o IP con 429', async () => {
  const env = createBaseEnv({
    RATE_LIMIT_MAX_PER_EMAIL: '2',
    RATE_LIMIT_MAX_PER_IP: '10',
  });
  const { fetchImpl } = createMockFetch();

  for (let i = 0; i < 2; i += 1) {
    const okResp = await handleConsultasRequest(
      makeConsultasRequest(
        {
          variant: 'viaje',
          name: 'Lucía Paredes',
          email: 'lucia@example.com',
          notes: `Consulta número ${i + 1}`,
          privacyConsent: true,
          turnstileToken: 'tok',
        },
        { idempotencyKey: `req_rate_${i}_00001` }
      ),
      env,
      { fetchImpl }
    );
    assert.equal(okResp.status, 200);
  }

  const limited = await handleConsultasRequest(
    makeConsultasRequest(
      {
        variant: 'viaje',
        name: 'Lucía Paredes',
        email: 'LUCIA@example.com',
        notes: 'Consulta número 3',
        privacyConsent: true,
        turnstileToken: 'tok',
      },
      { idempotencyKey: 'req_rate_3_00001' }
    ),
    env,
    { fetchImpl }
  );
  assert.equal(limited.status, 429);
});

test('Clarity (Agenda) valida respuestas, aisla notas/respuestas/rango/WhatsApp de Brevo y nunca toca Lista 3', async () => {
  const kv = new InMemoryKVStore();
  const env = createBaseEnv({ CONSULTAS_KV: kv });
  const { fetchImpl, calls } = createMockFetch();

  const resp = await handleConsultasRequest(
    makeConsultasRequest(
      {
        variant: 'claridad',
        name: 'Camila Torres',
        email: '  CAMILA.Torres@Example.COM ',
        whatsapp: '+51 949 465 083',
        clarityAnswers: {
          focusArea: 'Claridad para tomar decisiones',
          changeStage: 'Quiero empezar pronto',
          startTimeline: 'En los próximos 30 días',
          viajeInvestmentRange: 'Entre US$1,200 y US$1,499',
        },
        notes: 'Confidencia personal muy sensible que solo debe ir al correo privado.',
        privacyConsent: true,
        marketingConsent: false,
        originPage: '/agenda/',
        utms: { utm_source: 'instagram', utm_campaign: 'claridad-oct' },
        turnstileToken: 'tok-ok',
      },
      { idempotencyKey: 'clarity_submission_01' }
    ),
    env,
    {
      fetchImpl,
      uuidGenerator: () => 'sub-claridad-001',
      now: () => new Date('2026-10-26T15:30:00.000Z'),
    }
  );

  assert.equal(resp.status, 200);
  const body = (await resp.json()) as { ok: boolean; submissionId: string };
  assert.equal(body.ok, true);
  assert.equal(body.submissionId, 'sub-claridad-001');

  const brevoUpsert = calls.find((c) => c.url === 'https://api.brevo.com/v3/contacts');
  assert.ok(brevoUpsert);
  const upsertPayload = brevoUpsert.body as {
    email: string;
    listIds: number[];
    attributes: Record<string, unknown>;
  };

  assert.equal(upsertPayload.email, 'camila.torres@example.com');
  assert.deepEqual(upsertPayload.listIds, [15]);
  assert.equal(upsertPayload.listIds.includes(3), false);
  assert.equal(upsertPayload.listIds.includes(16), false);
  assert.equal(upsertPayload.attributes.PRIVACY_VERSION, '2026-10-26');
  assert.equal(upsertPayload.attributes.MARKETING_OPT_IN, undefined);

  // Asegurar que ningún dato íntimo ni respuesta abierta/WhatsApp/rango se envíe a Brevo
  const serializedBrevo = JSON.stringify(upsertPayload);
  assert.equal(serializedBrevo.includes('Confidencia personal'), false);
  assert.equal(serializedBrevo.includes('US$1,200'), false);
  assert.equal(serializedBrevo.includes('949 465 083'), false);

  // Mientras el correo privado y el registro durable sí contienen el expediente completo
  const smtpCall = calls.find((c) => c.url === 'https://api.brevo.com/v3/smtp/email');
  assert.ok(smtpCall);
  const smtpJson = JSON.stringify(smtpCall.body);
  assert.equal(smtpJson.includes('Confidencia personal muy sensible'), true);
  assert.equal(smtpJson.includes('Entre US$1,200 y US$1,499'), true);
  assert.equal(smtpJson.includes('+51 949 465 083'), true);

  const savedRaw = await kv.get('submission:sub-claridad-001');
  assert.ok(savedRaw);
  const saved = JSON.parse(savedRaw) as SubmissionRecord;
  assert.equal(saved.normalizedEmail, 'camila.torres@example.com');
  assert.equal(saved.marketingConsent, false);
  assert.equal(saved.notificationStatus, 'sent');
  assert.equal(saved.brevoStatus, 'synced');
});

test('Las 5 variantes sincronizan listas operativas correctas y marketingConsent=true añade lista de marketing', async () => {
  const kv = new InMemoryKVStore();
  const env = createBaseEnv({ CONSULTAS_KV: kv });

  const variants: Array<{ payload: Record<string, unknown>; expectedLists: number[] }> = [
    {
      payload: {
        variant: 'persona',
        name: 'Ana Rojas',
        email: 'ana@example.com',
        selection: 'Conocer Viaje RAÍZ',
        marketingConsent: true,
        privacyConsent: true,
        turnstileToken: 'tok',
      },
      expectedLists: [11, 16],
    },
    {
      payload: {
        variant: 'organizacion',
        name: 'Carlos Vega',
        organization: 'Acme Perú S.A.C.',
        email: 'carlos@acme.pe',
        selection: 'Talleres prácticos',
        marketingConsent: false,
        privacyConsent: true,
        turnstileToken: 'tok',
      },
      expectedLists: [12],
    },
    {
      payload: {
        variant: 'viaje',
        name: 'Sofía M.',
        email: 'sofia@example.com',
        notes: 'Busco acompañamiento de 3 meses.',
        marketingConsent: true,
        privacyConsent: true,
        turnstileToken: 'tok',
      },
      expectedLists: [13, 16],
    },
    {
      payload: {
        variant: 'contacto',
        inquiryType: 'persona',
        name: 'Elena P.',
        email: 'elena@example.com',
        notes: 'Tengo una duda sobre sesiones online.',
        marketingConsent: false,
        privacyConsent: true,
        turnstileToken: 'tok',
      },
      expectedLists: [14],
    },
  ];

  for (let i = 0; i < variants.length; i += 1) {
    const item = variants[i]!;
    const { fetchImpl, calls } = createMockFetch();
    const resp = await handleConsultasRequest(
      makeConsultasRequest(item.payload, { idempotencyKey: `var_test_${i}_001` }),
      env,
      { fetchImpl }
    );
    assert.equal(resp.status, 200);
    const upsert = calls.find((c) => c.url === 'https://api.brevo.com/v3/contacts');
    assert.ok(upsert);
    const listIds = (upsert.body as { listIds: number[] }).listIds.slice().sort((a, b) => a - b);
    assert.deepEqual(listIds, item.expectedLists);
  }
});

test('Contacto previamente en Lista 3 y con emailBlacklisted=true preserva desuscripción y nunca toca Lista 3', async () => {
  const env = createBaseEnv();
  const { fetchImpl, calls } = createMockFetch({
    existingContact: {
      status: 200,
      body: {
        id: 55,
        email: 'resuscribir@example.com',
        emailBlacklisted: true,
        listIds: [3],
      },
    },
  });

  const resp = await handleConsultasRequest(
    makeConsultasRequest(
      {
        variant: 'persona',
        name: 'Valeria',
        email: 'resuscribir@example.com',
        selection: 'Explorar mi Mapa RAÍZ',
        privacyConsent: true,
        marketingConsent: true, // aunque marque opt-in, no debe revertir emailBlacklisted
        turnstileToken: 'tok',
      },
      { idempotencyKey: 'blacklist_check_001' }
    ),
    env,
    { fetchImpl }
  );

  assert.equal(resp.status, 200);
  const upsert = calls.find((c) => c.url === 'https://api.brevo.com/v3/contacts');
  assert.ok(upsert);
  const payload = upsert.body as {
    listIds: number[];
    emailBlacklisted?: boolean;
    unlinkListIds?: number[];
    attributes: Record<string, unknown>;
  };

  assert.equal(payload.emailBlacklisted, true);
  assert.equal(payload.listIds.includes(3), false);
  assert.equal(payload.listIds.includes(16), false); // marketing no se re-activa si está blacklisted
  assert.equal(payload.unlinkListIds, undefined);
  assert.equal(payload.attributes.MARKETING_OPT_IN, undefined);
});

test('Mismo correo enviando dos servicios distintos genera registros independientes sin sobreescribirse', async () => {
  const kv = new InMemoryKVStore();
  const env = createBaseEnv({ CONSULTAS_KV: kv });
  const { fetchImpl } = createMockFetch();
  let counter = 0;

  const r1 = await handleConsultasRequest(
    makeConsultasRequest(
      {
        variant: 'persona',
        name: 'Diana',
        email: 'diana@example.com',
        selection: 'Conocer Viaje RAÍZ',
        notes: 'Primera consulta sobre personas',
        privacyConsent: true,
        turnstileToken: 'tok',
      },
      { idempotencyKey: 'multi_svc_001' }
    ),
    env,
    { fetchImpl, uuidGenerator: () => `sub-${++counter}` }
  );
  const r2 = await handleConsultasRequest(
    makeConsultasRequest(
      {
        variant: 'organizacion',
        name: 'Diana',
        organization: 'Innova Lab',
        email: 'diana@example.com',
        selection: 'Talleres prácticos',
        notes: 'Segunda consulta ahora para mi empresa',
        privacyConsent: true,
        turnstileToken: 'tok',
      },
      { idempotencyKey: 'multi_svc_002' }
    ),
    env,
    { fetchImpl, uuidGenerator: () => `sub-${++counter}` }
  );

  assert.equal(r1.status, 200);
  assert.equal(r2.status, 200);

  const rec1 = JSON.parse((await kv.get('submission:sub-1'))!) as SubmissionRecord;
  const rec2 = JSON.parse((await kv.get('submission:sub-2'))!) as SubmissionRecord;
  assert.equal(rec1.variant, 'persona');
  assert.equal(rec2.variant, 'organizacion');
  assert.equal(rec1.inquiry.notes, 'Primera consulta sobre personas');
  assert.equal(rec2.inquiry.notes, 'Segunda consulta ahora para mi empresa');
});

test('Doble clic con misma X-Idempotency-Key devuelve resultado idempotente sin duplicar Brevo ni correos', async () => {
  const kv = new InMemoryKVStore();
  const env = createBaseEnv({ CONSULTAS_KV: kv });
  const { fetchImpl, calls } = createMockFetch();

  const payload = {
    variant: 'contacto',
    inquiryType: 'persona',
    name: 'Mariana',
    email: 'mariana@example.com',
    notes: 'Quiero información',
    privacyConsent: true,
    turnstileToken: 'tok',
  };

  const first = await handleConsultasRequest(
    makeConsultasRequest(payload, { idempotencyKey: 'double_click_key_01' }),
    env,
    { fetchImpl, uuidGenerator: () => 'sub-idemp-1' }
  );
  const second = await handleConsultasRequest(
    makeConsultasRequest(payload, { idempotencyKey: 'double_click_key_01' }),
    env,
    { fetchImpl, uuidGenerator: () => 'sub-idemp-2' }
  );

  assert.equal(first.status, 200);
  assert.equal(second.status, 200);

  const secondJson = (await second.json()) as { submissionId: string; duplicate?: boolean };
  assert.equal(secondJson.submissionId, 'sub-idemp-1');
  assert.equal(secondJson.duplicate, true);

  // Brevo SMTP y contacto solo se llamaron 1 vez (para el primer envío)
  assert.equal(calls.filter((c) => c.url === 'https://api.brevo.com/v3/smtp/email').length, 1);
  assert.equal(calls.filter((c) => c.url === 'https://api.brevo.com/v3/contacts').length, 1);
});

test('Brevo 429 reintenta y tiene éxito; Brevo 500 persistente guarda registro pendiente sin filtrar error interno', async () => {
  const kv = new InMemoryKVStore();
  const env = createBaseEnv({ CONSULTAS_KV: kv });

  // Caso 1: 429 seguido de 201
  const mockRetry = createMockFetch({ upsertStatuses: [429, 201] });
  const respRetry = await handleConsultasRequest(
    makeConsultasRequest(
      {
        variant: 'viaje',
        name: 'Paula',
        email: 'paula@example.com',
        notes: 'Consulta de Viaje',
        privacyConsent: true,
        turnstileToken: 'tok',
      },
      { idempotencyKey: 'retry_429_case' }
    ),
    env,
    { fetchImpl: mockRetry.fetchImpl, sleepImpl: async () => {}, uuidGenerator: () => 'sub-retry-ok' }
  );
  assert.equal(respRetry.status, 200);
  const recOk = JSON.parse((await kv.get('submission:sub-retry-ok'))!) as SubmissionRecord;
  assert.equal(recOk.brevoStatus, 'synced');

  // Caso 2: Brevo 500 persistente -> KV conserva datos y notificación sale, sin exponer texto de error Brevo
  const mockFail = createMockFetch({ upsertStatuses: [500, 500, 500] });
  const respFail = await handleConsultasRequest(
    makeConsultasRequest(
      {
        variant: 'viaje',
        name: 'Paula',
        email: 'paula@example.com',
        notes: 'Consulta con caída temporal de CRM',
        privacyConsent: true,
        turnstileToken: 'tok',
      },
      { idempotencyKey: 'retry_500_case' }
    ),
    env,
    { fetchImpl: mockFail.fetchImpl, sleepImpl: async () => {}, uuidGenerator: () => 'sub-brevo-pending' }
  );
  assert.equal(respFail.status, 200);
  const jsonFail = await respFail.text();
  assert.equal(jsonFail.includes('secret-leak'), false);
  const recPending = JSON.parse((await kv.get('submission:sub-brevo-pending'))!) as SubmissionRecord;
  assert.equal(recPending.brevoStatus, 'pending_retry');
  assert.equal(recPending.notificationStatus, 'sent');
});

test('POST /v1/csp-report acepta reportes sin PII y retorna 204', async () => {
  const env = createBaseEnv();
  const resp = await handleConsultasRequest(
    new Request('https://api.anatoliazapata.com/v1/csp-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/csp-report' },
      body: JSON.stringify({
        'csp-report': {
          'violated-directive': 'script-src-elem',
          'blocked-uri': 'https://evil.example/script.js?token=secret',
        },
      }),
    }),
    env
  );
  assert.equal(resp.status, 204);
});
