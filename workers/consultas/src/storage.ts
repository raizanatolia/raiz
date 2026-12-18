import { KVStoreLike, NormalizedConsultation, SubmissionRecord } from './types';
import { sha256Hex } from './security';

const IDEMPOTENCY_TTL_SECONDS = 3600;
const SUBMISSION_TTL_SECONDS = 60 * 60 * 24 * 90; // 90 días de respaldo en KV operativo

export class InMemoryKVStore implements KVStoreLike {
  public readonly map = new Map<string, string>();

  async get(key: string): Promise<string | null> {
    return this.map.get(key) ?? null;
  }

  async put(
    key: string,
    value: string,
    _options?: { expirationTtl?: number }
  ): Promise<void> {
    this.map.set(key, value);
  }
}

export async function deriveIdempotencyKey(
  headerKey: string | null,
  inquiry: NormalizedConsultation
): Promise<string> {
  const cleanedHeader = headerKey?.trim();
  if (cleanedHeader && /^[a-zA-Z0-9_-]{8,128}$/.test(cleanedHeader)) {
    return `hdr:${cleanedHeader}`;
  }

  // Respaldo determinístico en ventana de 1 minuto si el navegador omitió X-Idempotency-Key
  const minuteBucket = inquiry.receivedAtIso.slice(0, 16);
  const digest = await sha256Hex(
    JSON.stringify({
      variant: inquiry.variant,
      email: inquiry.email,
      name: inquiry.name,
      selection: inquiry.selection || '',
      organization: inquiry.organization || '',
      notes: inquiry.notes || '',
      minuteBucket,
    })
  );
  return `auto:${digest}`;
}

export async function findIdempotentSubmission(
  store: KVStoreLike | undefined,
  idempotencyKey: string
): Promise<{ submissionId: string } | null> {
  if (!store) return null;
  const raw = await store.get(`idemp:${idempotencyKey}`);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { submissionId?: string };
    if (parsed.submissionId) {
      return { submissionId: parsed.submissionId };
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveSubmissionRecord(
  store: KVStoreLike | undefined,
  record: SubmissionRecord
): Promise<void> {
  if (!store) return;

  await store.put(
    `submission:${record.submissionId}`,
    JSON.stringify(record),
    { expirationTtl: SUBMISSION_TTL_SECONDS }
  );

  await store.put(
    `idemp:${record.idempotencyKey}`,
    JSON.stringify({ submissionId: record.submissionId }),
    { expirationTtl: IDEMPOTENCY_TTL_SECONDS }
  );
}
