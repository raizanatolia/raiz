export type ConsultationVariant =
  | 'persona'
  | 'organizacion'
  | 'viaje'
  | 'contacto'
  | 'claridad';

export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

export interface ClarityAnswersPayload {
  focusArea: string;
  changeStage: string;
  startTimeline: string;
  viajeInvestmentRange: string;
}

export interface ConsultasRequestPayload {
  variant: ConsultationVariant;
  name: string;
  email: string;
  organization?: string;
  selection?: string;
  inquiryType?: 'persona' | 'organizacion';
  whatsapp?: string;
  notes?: string;
  clarityAnswers?: ClarityAnswersPayload;
  privacyConsent: boolean;
  privacyPolicyVersion?: string;
  marketingConsent?: boolean;
  originPage?: string;
  utms?: UtmAttribution;
  turnstileToken?: string;
  _honey?: string;
}

export interface NormalizedConsultation {
  variant: ConsultationVariant;
  name: string;
  email: string;
  organization?: string;
  selection?: string;
  inquiryType?: 'persona' | 'organizacion';
  whatsapp?: string;
  notes?: string;
  clarityAnswers?: ClarityAnswersPayload;
  privacyConsent: true;
  privacyPolicyVersion: string;
  marketingConsent: boolean;
  originPage: string;
  utms: UtmAttribution;
  receivedAtIso: string;
}

export interface KVStoreLike {
  get(key: string): Promise<string | null>;
  put(
    key: string,
    value: string,
    options?: { expirationTtl?: number }
  ): Promise<void>;
}

export interface WorkerEnv {
  CONSULTAS_KV?: KVStoreLike;
  ALLOWED_ORIGINS?: string;
  PRIVACY_POLICY_VERSION?: string;
  COMMERCIAL_TO_EMAIL?: string;
  NOTIFICATION_FROM_EMAIL?: string;
  NOTIFICATION_FROM_NAME?: string;
  BREVO_API_KEY?: string;
  BREVO_FORBIDDEN_LIST_IDS?: string;
  BREVO_LIST_PERSONAS?: string;
  BREVO_LIST_ORGANIZACIONES?: string;
  BREVO_LIST_VIAJE?: string;
  BREVO_LIST_CONTACTO?: string;
  BREVO_LIST_CLARIDAD?: string;
  BREVO_LIST_MARKETING?: string;
  TURNSTILE_SECRET_KEY?: string;
  REQUIRE_TURNSTILE?: string;
  TURNSTILE_EXPECTED_HOSTNAME?: string;
  RATE_LIMIT_WINDOW_SECONDS?: string;
  RATE_LIMIT_MAX_PER_IP?: string;
  RATE_LIMIT_MAX_PER_EMAIL?: string;
}

export interface BrevoContactResponse {
  id?: number;
  email?: string;
  emailBlacklisted?: boolean;
  smsBlacklisted?: boolean;
  listIds?: number[];
  attributes?: Record<string, string | number | boolean | null>;
}

export interface SubmissionRecord {
  submissionId: string;
  idempotencyKey: string;
  receivedAtIso: string;
  origin: string;
  variant: ConsultationVariant;
  normalizedEmail: string;
  privacyPolicyVersion: string;
  marketingConsent: boolean;
  inquiry: NormalizedConsultation;
  notificationStatus: 'pending' | 'sent' | 'failed';
  brevoStatus: 'pending' | 'synced' | 'skipped_unconfigured' | 'pending_retry';
  brevoListIdsApplied: number[];
  preservedBlacklist?: boolean;
}

export interface ConsultationSuccessResponse {
  ok: true;
  submissionId: string;
  duplicate?: boolean;
  message: string;
}

export interface ConsultationErrorResponse {
  ok: false;
  code:
    | 'ORIGIN_FORBIDDEN'
    | 'METHOD_NOT_ALLOWED'
    | 'INVALID_CONTENT_TYPE'
    | 'PAYLOAD_TOO_LARGE'
    | 'INVALID_JSON'
    | 'FORBIDDEN_FIELD'
    | 'VALIDATION_ERROR'
    | 'BOT_VERIFICATION_FAILED'
    | 'RATE_LIMITED'
    | 'SERVICE_UNAVAILABLE';
  message: string;
  field?: string;
}
