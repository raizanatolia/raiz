import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Clock,
  MessageCircle,
  Calendar,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  Sprout,
  Mail,
} from 'lucide-react';
import { BRAND_ASSETS } from '../data/images';
import { CONTACT, PageId } from '../data/content';
import {
  CLARITY_OPTIONAL_QUESTION,
  CLARITY_QUESTIONS,
  CLARITY_SESSION_CONFIG,
  ClarityQuestion,
} from '../config/claritySession';
import {
  buildWhatsAppUrl,
  formatWhatsAppNumber,
  resolveFormTransport,
  submitInquiry,
} from '../config/forms';
import { useFormRequestId } from '../lib/useFormRequestId';
import {
  trackClaritySessionLead,
  trackClarityWhatsappContact,
} from '../lib/analytics';
import ConsentCheckboxes from '../components/ConsentCheckboxes';
import TurnstileWidget from '../components/TurnstileWidget';
import OrganicTrace from '../components/OrganicTrace';
import {
  clearAgendaDraft,
  getAgendaDraft,
  saveAgendaDraft,
  setLegalReturnContext,
} from '../lib/agendaDraft';
import {
  BOTANICAL_EASE,
  ScrollBrushStroke,
  ScrollReveal,
} from '../components/ScrollMotion';

interface AgendaPageProps {
  onNavigate?: (page: PageId) => void;
}

type QuestionAnswers = Record<ClarityQuestion['id'], string>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidInternationalWhatsApp(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  const startsWithPrefix = trimmed.startsWith('+') || trimmed.startsWith('00');
  const digits = trimmed.replace(/\D/g, '');
  return startsWithPrefix && digits.length >= 8 && digits.length <= 15;
}

export default function AgendaPage({ onNavigate }: AgendaPageProps) {
  const shouldReduceMotion = useReducedMotion();

  const [initialDraft] = useState(() => getAgendaDraft());

  const [nombre, setNombre] = useState(initialDraft.nombre);
  const [email, setEmail] = useState(initialDraft.email);
  const [whatsapp, setWhatsapp] = useState(initialDraft.whatsapp);
  const [answers, setAnswers] = useState<QuestionAnswers>(initialDraft.answers);
  const [additionalNotes, setAdditionalNotes] = useState(initialDraft.additionalNotes);
  const [privacyAccepted, setPrivacyAccepted] = useState(initialDraft.privacyAccepted);
  const [marketingAccepted, setMarketingAccepted] = useState(initialDraft.marketingAccepted);
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);

  useEffect(() => {
    saveAgendaDraft({
      nombre,
      email,
      whatsapp,
      answers,
      additionalNotes,
      privacyAccepted,
      marketingAccepted,
    });
  }, [
    nombre,
    email,
    whatsapp,
    answers,
    additionalNotes,
    privacyAccepted,
    marketingAccepted,
  ]);

  const [validationError, setValidationError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const formSectionRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);

  const { getRequestId, rotateRequestId } = useFormRequestId(
    JSON.stringify({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      whatsapp: whatsapp.trim(),
      answers,
      additionalNotes: additionalNotes.trim(),
      privacyAccepted,
      marketingAccepted,
    })
  );

  const whatsappUrl = buildWhatsAppUrl(
    CLARITY_SESSION_CONFIG.whatsappConfirmationMessage
  );
  const whatsappDisplay = formatWhatsAppNumber();

  useEffect(() => {
    if (!isSubmitted) return;
    const rafId = window.requestAnimationFrame(() => {
      confirmationRef.current?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        block: 'center',
      });
      confirmationRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isSubmitted, shouldReduceMotion]);

  const scrollToForm = useCallback(() => {
    if (typeof document === 'undefined') return;
    const target = formSectionRef.current || document.getElementById('formulario-sesion-claridad');
    if (target) {
      target.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }

    window.setTimeout(
      () => {
        if (isSubmitted) {
          confirmationRef.current?.focus({ preventScroll: true });
        } else {
          nameInputRef.current?.focus({ preventScroll: true });
        }
      },
      shouldReduceMotion ? 30 : 380
    );
  }, [isSubmitted, shouldReduceMotion]);

  const handleAnswerChange = (questionId: ClarityQuestion['id'], option: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
    if (validationError) setValidationError('');
  };

  const handleCopyMessage = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(
          CLARITY_SESSION_CONFIG.whatsappConfirmationMessage
        );
        setCopiedMessage(true);
        window.setTimeout(() => setCopiedMessage(false), 3000);
      }
    } catch {
      // Fallback: el texto completo permanece visible para copia manual
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || isSubmitted) return;

    setValidationError('');
    setSubmitError('');

    const cleanName = nombre.trim();
    const cleanEmail = email.trim();
    const cleanWhatsapp = whatsapp.trim();
    const cleanNotes = additionalNotes.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setValidationError('Por favor, escribe tu nombre para poder dirigirnos a ti (mínimo 2 caracteres).');
      nameInputRef.current?.focus();
      return;
    }

    if (!cleanEmail || cleanEmail.length > 254 || !EMAIL_REGEX.test(cleanEmail)) {
      setValidationError('Por favor, ingresa un correo electrónico válido.');
      document.getElementById('clarity-email')?.focus();
      return;
    }

    if (!isValidInternationalWhatsApp(cleanWhatsapp)) {
      setValidationError(
        'Ingresa tu número de WhatsApp con prefijo internacional y entre 8 y 15 dígitos (por ejemplo, +51 949 465 083).'
      );
      document.getElementById('clarity-whatsapp')?.focus();
      return;
    }

    for (const q of CLARITY_QUESTIONS) {
      if (!answers[q.id]) {
        setValidationError(
          `Por favor, selecciona una opción en la pregunta ${q.number}: «${q.label}»`
        );
        document.getElementById(`question-${q.id}-legend`)?.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
          block: 'center',
        });
        return;
      }
    }

    if (!privacyAccepted) {
      setValidationError(
        'Marca la casilla de aceptación de la Política de Privacidad para poder enviar tus respuestas.'
      );
      document.getElementById('clarity-privacy-consent')?.focus();
      return;
    }

    if (honeypot.trim().length > 0) {
      setIsSubmitted(true);
      return;
    }

    if (resolveFormTransport('claridad') !== 'legacy' && !turnstileToken) {
      setValidationError(
        'Completa la verificación de seguridad antes de enviar tus respuestas.'
      );
      return;
    }

    setIsSubmitting(true);

    const requestId = getRequestId();
    const result = await submitInquiry(
      {
        variant: 'claridad',
        requestId,
        name: cleanName,
        email: cleanEmail.toLowerCase(),
        whatsapp: cleanWhatsapp,
        clarityAnswers: answers,
        ...(cleanNotes ? { additionalNotes: cleanNotes } : {}),
        privacyConsent: true,
        marketingConsent: marketingAccepted,
        turnstileToken,
        originPage: '/agenda/',
        website: '',
      },
      { requestId }
    );
    setIsSubmitting(false);

    if (result.ok) {
      void trackClaritySessionLead();
      clearAgendaDraft();
      setTurnstileToken('');
      setTurnstileResetSignal((prev) => prev + 1);
      rotateRequestId();
      setIsSubmitted(true);
      return;
    }

    if (result.needsNewRequestId) {
      rotateRequestId();
    }
    if (result.needsTurnstileReset) {
      setTurnstileToken('');
      setTurnstileResetSignal((prev) => prev + 1);
    }

    if (result.activationPending) {
      setSubmitError(
        `El buzón de recepción de formularios aún requiere confirmación única de activación. Tus respuestas se conservan aquí abajo: intenta nuevamente en unos momentos o escribe a ${CONTACT.email}.`
      );
      return;
    }

    setSubmitError(
      `${result.message || 'No pudimos enviar tus respuestas en este momento.'} Tus respuestas siguen guardadas en pantalla para que puedas volver a intentarlo.`
    );
  };

  return (
    <div className="bg-[#F2EBDD] text-[#363D28] font-sans overflow-x-hidden">
      {/* ===================================================================== */}
      {/* SECCIÓN PRINCIPAL: INVITACIÓN, CONDICIONES, 3 PASOS Y FORMULARIO     */}
      {/* ===================================================================== */}
      <section className="pt-24 sm:pt-28 lg:pt-30 pb-12 sm:pb-16 lg:pb-20">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
            {/* --------------------------------------------------------------- */}
            {/* COLUMNA IZQUIERDA: TITULAR, CONDICIONES, PASOS Y RETRATO        */}
            {/* --------------------------------------------------------------- */}
            <div className="lg:col-span-5 flex flex-col space-y-5 sm:space-y-6 lg:sticky lg:top-24">
              <ScrollReveal immediate delay={0.04} distance={12}>
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-[1.5px] bg-[#7A5F2B] shrink-0" aria-hidden="true" />
                  <p className="text-[11px] sm:text-xs font-sans font-semibold tracking-[0.2em] uppercase text-[#463F37]">
                    SESIÓN DE CLARIDAD · ANATOLIA ZAPATA
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal immediate delay={0.1} distance={16}>
                <h1 className="text-[2rem] sm:text-4xl lg:text-[2.5rem] xl:text-[2.85rem] font-sans font-bold text-[#222719] leading-[1.14] tracking-tight text-balance">
                  Hagamos una pausa{' '}
                  <span className="block sm:inline lg:block mt-0.5">
                    para{' '}
                    <span className="font-serif italic font-semibold text-[#363D28] relative inline-block">
                      hablar de ti.
                      <ScrollBrushStroke
                        d="M3 8 C 36 13, 88 2, 117 7"
                        viewBox="0 0 120 12"
                        strokeWidth={4}
                        delay={0.22}
                        className="absolute -bottom-2 left-0 w-full h-3 text-[#C8D674] pointer-events-none"
                      />
                    </span>
                  </span>
                </h1>
              </ScrollReveal>

              <ScrollReveal immediate delay={0.15} distance={14}>
                <p className="text-[15px] sm:text-base font-sans text-[#363D28] font-normal leading-relaxed">
                  En esta sesión individual vamos a conversar sobre lo que estás viviendo, qué te gustaría cambiar y cuál podría ser tu siguiente paso.
                </p>
              </ScrollReveal>

              {/* Condiciones transparentes antes del formulario */}
              <ScrollReveal immediate delay={0.2} distance={12}>
                <div className="rounded-2xl bg-[#FBF8F2] border border-[#363D28]/14 p-4 sm:p-5 space-y-3 shadow-[0_6px_22px_-12px_rgba(54,61,40,0.08)]">
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-full bg-[#78866A]/14 text-[#4E5A38] flex items-center justify-center shrink-0 mt-0.5">
                      <Clock className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm sm:text-[15px] font-sans font-bold text-[#222719]">
                        {CLARITY_SESSION_CONFIG.summaryLine}
                      </p>
                      <p className="text-sm font-sans font-semibold text-[#4E5A38]">
                        {CLARITY_SESSION_CONFIG.investmentLine}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-[13px] font-sans text-[#463F37] leading-relaxed pl-11 border-t border-[#363D28]/10 pt-2.5">
                    {CLARITY_SESSION_CONFIG.viajeRaizDiscountNote}
                  </p>
                </div>
              </ScrollReveal>

              {/* Botón inicial accesible que lleva suavemente al formulario */}
              <div className="pt-0.5">
                <button
                  type="button"
                  onClick={scrollToForm}
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-xs sm:text-sm font-sans font-bold tracking-wider uppercase bg-[#363D28] hover:bg-[#222719] text-[#F2EBDD] transition-all duration-200 shadow-xs active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#363D28] cursor-pointer"
                >
                  <span>Quiero mi sesión de claridad</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>

              {/* Los 3 pasos breves */}
              <ScrollReveal immediate delay={0.24} distance={12}>
                <div className="space-y-3 py-3 border-y border-[#363D28]/12">
                  <p className="text-[11px] font-sans font-bold tracking-[0.18em] uppercase text-[#4E5A38]">
                    Cómo funciona en 3 pasos
                  </p>
                  <ol className="space-y-3">
                    <li className="flex items-start gap-3 text-sm font-sans text-[#363D28]">
                      <span className="w-8 h-8 rounded-full bg-[#FBF8F2] border border-[#363D28]/15 text-[#4E5A38] flex items-center justify-center shrink-0">
                        <MessageCircle className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                      </span>
                      <span className="pt-1 leading-snug">
                        <strong className="font-semibold text-[#222719]">1.</strong> Cuéntame qué te gustaría trabajar.
                      </span>
                    </li>
                    <li className="flex items-start gap-3 text-sm font-sans text-[#363D28]">
                      <span className="w-8 h-8 rounded-full bg-[#FBF8F2] border border-[#363D28]/15 text-[#7A5F2B] flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                      </span>
                      <span className="pt-1 leading-snug">
                        <strong className="font-semibold text-[#222719]">2.</strong> Coordinamos el pago por WhatsApp.
                      </span>
                    </li>
                    <li className="flex items-start gap-3 text-sm font-sans text-[#363D28]">
                      <span className="w-8 h-8 rounded-full bg-[#FBF8F2] border border-[#363D28]/15 text-[#4E5A38] flex items-center justify-center shrink-0">
                        <Calendar className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                      </span>
                      <span className="pt-1 leading-snug">
                        <strong className="font-semibold text-[#222719]">3.</strong> Una vez confirmado el pago, te envío el enlace para que elijas tu horario.
                      </span>
                    </li>
                  </ol>
                </div>
              </ScrollReveal>

              {/* Retrato compacto en móvil */}
              <div className="lg:hidden flex items-center gap-3.5 py-1">
                <img
                  src={BRAND_ASSETS.anatoliaSplitCard}
                  alt="Anatolia Zapata, creadora del Método RAÍZ"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-2xl object-cover object-top border border-[#363D28]/15 shrink-0 bg-[#EAE2D2]"
                  loading="eager"
                />
                <div>
                  <p className="font-serif italic text-xl text-[#222719] leading-tight">
                    Anatolia Zapata
                  </p>
                  <p className="text-xs font-sans text-[#463F37]/85 tracking-wide">
                    Creadora del Método RAÍZ
                  </p>
                </div>
              </div>

              {/* Retrato auténtico de Anatolia + firma editorial (Escritorio) */}
              <ScrollReveal immediate delay={0.28} distance={16} className="hidden lg:block">
                <div className="rounded-2xl bg-[#FBF8F2] border border-[#363D28]/12 overflow-hidden">
                  <div className="grid grid-cols-12 items-center">
                    <div className="col-span-5 aspect-[4/4.3] bg-[#EAE2D2] overflow-hidden">
                      <img
                        src={BRAND_ASSETS.anatoliaSplitCard}
                        alt="Anatolia Zapata, creadora del Método RAÍZ"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top select-none"
                        loading="eager"
                      />
                    </div>
                    <div className="col-span-7 p-5 space-y-1.5">
                      <p className="font-serif italic text-2xl text-[#222719] leading-tight">
                        Anatolia Zapata
                      </p>
                      <p className="text-xs font-sans uppercase tracking-[0.14em] text-[#4E5A38] font-semibold">
                        Creadora del Método RAÍZ
                      </p>
                      <p className="text-xs font-sans text-[#463F37]/85 leading-relaxed pt-1">
                        Un encuentro cercano, confidencial y sin presiones para observar tu momento actual.
                      </p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* COLUMNA DERECHA: FORMULARIO BREVE O CONFIRMACIÓN POST-ENVÍO     */}
            {/* --------------------------------------------------------------- */}
            <div
              id="formulario-sesion-claridad"
              ref={formSectionRef}
              className="lg:col-span-7 scroll-mt-24 space-y-4"
            >
              {isSubmitted ? (
                <motion.div
                  ref={confirmationRef}
                  tabIndex={-1}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: BOTANICAL_EASE }}
                  role="status"
                  aria-live="polite"
                  className="rounded-2xl sm:rounded-3xl border border-[#5A6836]/30 bg-[#FBF8F2] p-6 sm:p-8 md:p-10 shadow-[0_12px_32px_-14px_rgba(54,61,40,0.12)] space-y-6 outline-none"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#5A6836]/12 text-[#5A6836] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div className="space-y-2.5">
                      <span className="text-[11px] font-sans font-bold uppercase tracking-[0.18em] text-[#7A5F2B]">
                        PASO 2 · COORDINACIÓN DE PAGO
                      </span>
                      <h2 className="font-serif italic text-2xl sm:text-3xl font-semibold text-[#222719] leading-tight">
                        Gracias por compartirlo conmigo.
                      </h2>
                      <p className="text-sm sm:text-base font-sans text-[#363D28] leading-relaxed">
                        El siguiente paso es coordinar el pago de US$25 por WhatsApp. Cuando lo confirme, te enviaré el enlace para que elijas tu horario.
                      </p>
                    </div>
                  </div>

                  {/* Resumen transparente: no implica pago ni reserva confirmada */}
                  <div className="rounded-2xl bg-[#F2EBDD]/80 border border-[#363D28]/12 p-4 sm:p-5 space-y-2 text-xs sm:text-sm font-sans text-[#463F37]">
                    <p className="font-semibold text-[#222719]">
                      {CLARITY_SESSION_CONFIG.summaryLine} · {CLARITY_SESSION_CONFIG.investmentLine}
                    </p>
                    <p>{CLARITY_SESSION_CONFIG.viajeRaizDiscountNote}</p>
                  </div>

                  {/* Botón único de acción hacia WhatsApp */}
                  <div className="space-y-4 pt-1">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        void trackClarityWhatsappContact();
                      }}
                      className="w-full sm:w-auto min-h-[52px] inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full text-xs sm:text-sm font-sans font-bold tracking-wider uppercase bg-[#5A6836] hover:bg-[#363D28] text-[#FAF7F2] transition-all duration-200 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#363D28]"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Coordinar mi pago por WhatsApp</span>
                    </a>

                    {/* Respaldo explícito dentro de la página */}
                    <div className="rounded-2xl bg-white border border-[#363D28]/12 p-4 sm:p-5 space-y-3 text-xs sm:text-sm font-sans text-[#463F37]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p>
                          Si no se abre WhatsApp automáticamente, escríbenos al{' '}
                          <strong className="text-[#222719] font-bold">
                            {whatsappDisplay}
                          </strong>
                        </p>
                        <button
                          type="button"
                          onClick={handleCopyMessage}
                          className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#363D28]/25 text-xs font-semibold text-[#363D28] hover:bg-[#F2EBDD] transition-colors cursor-pointer"
                        >
                          {copiedMessage ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#5A6836]" aria-hidden="true" />
                              <span>Mensaje copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-[#A18347]" aria-hidden="true" />
                              <span>Copiar mensaje</span>
                            </>
                          )}
                        </button>
                      </div>

                      <p className="text-xs text-[#463F37] bg-[#FAF7F2] rounded-xl p-3 border border-[#363D28]/10 leading-relaxed select-all">
                        {CLARITY_SESSION_CONFIG.whatsappConfirmationMessage}
                      </p>
                    </div>
                  </div>

                  <div className="pt-1 flex items-center gap-2 text-sm font-serif italic text-[#363D28]">
                    <Sprout className="w-4 h-4 text-[#78866A] shrink-0" aria-hidden="true" />
                    <span>Anatolia verificará el pago personalmente para compartirte el enlace de agenda.</span>
                  </div>
                </motion.div>
              ) : (
                <div className="rounded-2xl sm:rounded-3xl border border-[#363D28]/14 bg-[#FBF8F2] p-5 sm:p-8 shadow-[0_8px_28px_-14px_rgba(54,61,40,0.08)] space-y-6">
                  <div className="space-y-1.5 border-b border-[#363D28]/12 pb-4">
                    <span className="text-[11px] font-sans font-bold uppercase tracking-[0.18em] text-[#7A5F2B]">
                      PASO 1 · CUÉNTAME SOBRE TU MOMENTO
                    </span>
                    <h2 className="text-2xl sm:text-[1.75rem] font-sans font-bold text-[#222719] tracking-tight">
                      Responde estas preguntas breves
                    </h2>
                    <p className="text-sm font-sans text-[#463F37]">
                      Toma menos de 2 minutos. Al enviar tus respuestas verás el botón para coordinar el pago por WhatsApp.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    {/* Honeypot antispam oculto */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="clarity-honey">No completar</label>
                      <input
                        id="clarity-honey"
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    {/* Datos de contacto */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="clarity-name"
                          className="block text-sm font-sans font-semibold text-[#222719] mb-1.5"
                        >
                          Nombre <span className="text-[#9E2A2B]" aria-hidden="true">*</span>
                        </label>
                        <input
                          ref={nameInputRef}
                          id="clarity-name"
                          name="name"
                          type="text"
                          required
                          maxLength={100}
                          autoComplete="name"
                          value={nombre}
                          onChange={(e) => {
                            setNombre(e.target.value);
                            if (validationError) setValidationError('');
                          }}
                          placeholder="¿Cómo prefieres que te llame?"
                          className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white border border-[#363D28]/20 text-sm sm:text-base text-[#222719] placeholder:text-[#463F37]/50 focus:outline-none focus:ring-2 focus:ring-[#5A6836]/40 focus:border-[#5A6836]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="clarity-email"
                          className="block text-sm font-sans font-semibold text-[#222719] mb-1.5"
                        >
                          Correo electrónico <span className="text-[#9E2A2B]" aria-hidden="true">*</span>
                        </label>
                        <input
                          id="clarity-email"
                          name="email"
                          type="email"
                          required
                          maxLength={254}
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (validationError) setValidationError('');
                          }}
                          placeholder="tu@correo.com"
                          className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white border border-[#363D28]/20 text-sm sm:text-base text-[#222719] placeholder:text-[#463F37]/50 focus:outline-none focus:ring-2 focus:ring-[#5A6836]/40 focus:border-[#5A6836]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="clarity-whatsapp"
                          className="block text-sm font-sans font-semibold text-[#222719] mb-1.5"
                        >
                          WhatsApp con prefijo internacional{' '}
                          <span className="text-[#9E2A2B]" aria-hidden="true">*</span>
                        </label>
                        <input
                          id="clarity-whatsapp"
                          name="whatsapp"
                          type="tel"
                          required
                          maxLength={24}
                          autoComplete="tel"
                          value={whatsapp}
                          onChange={(e) => {
                            setWhatsapp(e.target.value);
                            if (validationError) setValidationError('');
                          }}
                          placeholder="+51 949 465 083"
                          className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white border border-[#363D28]/20 text-sm sm:text-base text-[#222719] placeholder:text-[#463F37]/50 focus:outline-none focus:ring-2 focus:ring-[#5A6836]/40 focus:border-[#5A6836]"
                        />
                      </div>
                    </div>

                    {/* Preguntas 1 a 4 (selección única) */}
                    <div className="space-y-6 pt-1">
                      {CLARITY_QUESTIONS.map((q) => (
                        <fieldset key={q.id} className="space-y-2.5">
                          <legend
                            id={`question-${q.id}-legend`}
                            className="text-sm sm:text-[15px] font-sans font-semibold text-[#222719] leading-snug"
                          >
                            {q.number}. {q.label}{' '}
                            <span className="text-[#9E2A2B]" aria-hidden="true">*</span>
                          </legend>

                          {q.helperNote && (
                            <p className="text-xs sm:text-[13px] font-sans text-[#463F37] bg-[#EAE2D2]/55 border border-[#363D28]/10 rounded-xl px-3.5 py-2.5 leading-relaxed">
                              {q.helperNote}
                            </p>
                          )}

                          <div className="grid grid-cols-1 gap-2 pt-0.5">
                            {q.options.map((option, idx) => {
                              const inputId = `${q.id}-${idx}`;
                              const checked = answers[q.id] === option;
                              return (
                                <label
                                  key={option}
                                  htmlFor={inputId}
                                  className={`flex items-center gap-3 min-h-[46px] px-4 py-2.5 rounded-xl border text-sm font-sans transition-colors cursor-pointer ${
                                    checked
                                      ? 'bg-[#363D28]/[0.07] border-[#5A6836] text-[#222719] font-medium'
                                      : 'bg-white border-[#363D28]/16 text-[#363D28] hover:border-[#363D28]/35'
                                  }`}
                                >
                                  <input
                                    id={inputId}
                                    type="radio"
                                    name={q.id}
                                    value={option}
                                    checked={checked}
                                    onChange={() => handleAnswerChange(q.id, option)}
                                    className="h-4 w-4 accent-[#5A6836] shrink-0 cursor-pointer"
                                  />
                                  <span className="leading-snug">{option}</span>
                                </label>
                              );
                            })}
                          </div>
                        </fieldset>
                      ))}

                      {/* Pregunta 5 opcional */}
                      <div className="space-y-1.5">
                        <label
                          htmlFor="clarity-notes"
                          className="block text-sm sm:text-[15px] font-sans font-semibold text-[#222719]"
                        >
                          {CLARITY_OPTIONAL_QUESTION.number}. {CLARITY_OPTIONAL_QUESTION.label}
                        </label>
                        <textarea
                          id="clarity-notes"
                          name="additionalNotes"
                          rows={3}
                          maxLength={CLARITY_OPTIONAL_QUESTION.maxLength}
                          value={additionalNotes}
                          onChange={(e) => setAdditionalNotes(e.target.value)}
                          placeholder="Puedes compartir brevemente tu contexto o lo que te gustaría priorizar..."
                          className="w-full px-4 py-3 rounded-xl bg-white border border-[#363D28]/20 text-sm sm:text-base text-[#222719] placeholder:text-[#463F37]/50 focus:outline-none focus:ring-2 focus:ring-[#5A6836]/40 focus:border-[#5A6836]"
                        />
                        <p className="text-xs font-sans text-[#463F37]/85 leading-relaxed">
                          {CLARITY_OPTIONAL_QUESTION.helperText}
                        </p>
                      </div>
                    </div>

                    {/* Consentimiento explícito de Política de Privacidad + marketing opcional */}
                    <ConsentCheckboxes
                      idPrefix="clarity"
                      variant="boxed"
                      privacyChecked={privacyAccepted}
                      onPrivacyChange={(checked) => {
                        setPrivacyAccepted(checked);
                        if (validationError) setValidationError('');
                      }}
                      marketingChecked={marketingAccepted}
                      onMarketingChange={setMarketingAccepted}
                      disabled={isSubmitting}
                      onNavigate={(page) => {
                        if (page === 'politica-de-privacidad') {
                          setLegalReturnContext('agenda');
                        }
                        onNavigate?.(page);
                      }}
                    />

                    {resolveFormTransport('claridad') !== 'legacy' && (
                      <TurnstileWidget
                        form="claridad"
                        token={turnstileToken}
                        onTokenChange={(nextToken) => {
                          setTurnstileToken(nextToken);
                          if (validationError) setValidationError('');
                        }}
                        resetSignal={turnstileResetSignal}
                        disabled={isSubmitting}
                      />
                    )}

                    {/* Mensajes de validación o error de envío */}
                    {(validationError || submitError) && (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#FFF6F4] border border-[#B91C1C]/30 p-4 flex items-start gap-3 text-xs sm:text-sm font-sans text-[#7F1D1D]"
                      >
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#B91C1C]" aria-hidden="true" />
                        <div className="space-y-2">
                          <p className="leading-relaxed">{validationError || submitError}</p>
                          {submitError && (
                            <p className="text-xs text-[#463F37]">
                              También puedes escribir directamente a{' '}
                              <a
                                href={`mailto:${CONTACT.email}`}
                                className="inline-flex items-center gap-1 font-semibold underline text-[#222719]"
                              >
                                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                                {CONTACT.email}
                              </a>
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Resumen discreto de condiciones de la sesión antes del botón de envío */}
                    <div className="rounded-xl bg-[#FAF7F2] border border-[#363D28]/14 px-4 py-3.5 text-xs sm:text-[13px] font-sans text-[#463F37] space-y-1.5 leading-relaxed">
                      <p className="font-semibold text-[#222719]">
                        Sesión de claridad · 40 minutos · US$25
                      </p>
                      <p>El importe se descuenta de Viaje RAÍZ si decides iniciar el programa.</p>
                      <p>Puedes solicitar una reprogramación con al menos 4 horas de anticipación.</p>
                      <p>
                        Las cancelaciones por decisión de la participante no contemplan devolución, salvo los
                        casos previstos por la legislación aplicable.
                      </p>
                      <p className="pt-1">
                        <a
                          href="/terminos-y-condiciones/"
                          onClick={(e) => {
                            e.preventDefault();
                            saveAgendaDraft({
                              nombre,
                              email,
                              whatsapp,
                              answers,
                              additionalNotes,
                              privacyAccepted,
                              marketingAccepted,
                            });
                            setLegalReturnContext('agenda');
                            if (onNavigate) {
                              onNavigate('terminos-y-condiciones');
                            } else {
                              window.history.pushState(null, '', '/terminos-y-condiciones/');
                              window.dispatchEvent(new PopStateEvent('popstate'));
                            }
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="font-semibold text-[#222719] underline underline-offset-2 hover:text-[#5A6836] transition-colors"
                        >
                          Consultar términos y condiciones
                        </a>
                      </p>
                    </div>

                    {/* Botón de envío */}
                    <div className="pt-1 space-y-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full min-h-[52px] inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full text-xs sm:text-sm font-sans font-bold tracking-wider uppercase bg-[#363D28] hover:bg-[#222719] disabled:opacity-70 text-[#F2EBDD] transition-all duration-200 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#363D28] cursor-pointer"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                            <span>Enviando tus respuestas...</span>
                          </>
                        ) : (
                          <>
                            <span>Enviar mis respuestas</span>
                            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                          </>
                        )}
                      </button>
                      <p className="text-[11px] font-sans text-[#463F37]/80 text-center">
                        El pago de US$25 se coordina recién en el siguiente paso por WhatsApp.
                      </p>
                    </div>
                  </form>

                  <noscript>
                    <div className="rounded-xl bg-[#EAE2D2] p-4 text-xs sm:text-sm font-sans text-[#222719]">
                      Para completar y enviar el formulario de Sesión de Claridad necesitas JavaScript habilitado, o puedes escribirnos a{' '}
                      <a href={`mailto:${CONTACT.email}`} className="underline font-semibold">
                        {CONTACT.email}
                      </a>
                      .
                    </div>
                  </noscript>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECCIÓN DE CONTINUIDAD CON MAPA RAÍZ                                  */}
      {/* ===================================================================== */}
      <section className="py-10 sm:py-14">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal distance={18} duration={0.6}>
            <div className="rounded-2xl sm:rounded-3xl bg-[#78866A]/[0.09] border border-[#363D28]/12 p-6 sm:p-10 md:p-12">
              <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-start gap-5 sm:gap-7">
                <div className="w-12 h-12 rounded-2xl bg-[#FBF8F2] border border-[#363D28]/12 flex items-center justify-center shrink-0">
                  <img
                    src={BRAND_ASSETS.isotipo}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 object-contain opacity-90"
                  />
                </div>

                <div className="space-y-3">
                  <h2 className="text-xl sm:text-2xl font-sans font-bold text-[#222719] tracking-tight">
                    ¿Ya tienes tu Mapa RAÍZ?
                  </h2>
                  <p className="text-sm sm:text-base font-sans text-[#363D28] leading-relaxed">
                    Si ya realizaste tu mapa, tenlo a la mano. Podemos conversar sobre lo que descubriste, los recursos que hoy te sostienen y aquello que te gustaría fortalecer.
                  </p>
                  <p className="text-sm sm:text-base font-sans text-[#463F37] leading-relaxed">
                    Si todavía no lo has hecho, también podemos empezar desde lo que estás viviendo hoy.
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECCIÓN CIERRE EMOCIONAL COMPACTO                                     */}
      {/* ===================================================================== */}
      <section className="bg-[#363D28] text-[#F2EBDD] py-14 sm:py-16 border-t border-[#222719]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <ScrollReveal distance={16} duration={0.6}>
            <OrganicTrace variant="horizontal" className="opacity-70 pb-1" />

            <blockquote className="font-serif italic text-2xl sm:text-3xl md:text-[2.15rem] text-[#FBF8F2] leading-[1.3] font-normal text-balance">
              «También mereces un espacio para pensar en la vida que quieres construir.»
            </blockquote>

            <p className="text-xs sm:text-sm font-sans tracking-[0.2em] uppercase text-[#C4A76C] font-medium pt-3">
              Anatolia Zapata
            </p>

            <div className="pt-6">
              <button
                type="button"
                onClick={scrollToForm}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-7 py-3 rounded-full text-xs font-sans font-bold tracking-[0.14em] uppercase border border-[#F2EBDD]/35 text-[#FBF8F2] hover:bg-[#F2EBDD] hover:text-[#222719] transition-all duration-200 cursor-pointer"
              >
                <span>
                  {isSubmitted ? 'IR A COORDINAR MI PAGO' : 'QUIERO MI SESIÓN DE CLARIDAD'}
                </span>
                <ArrowUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
