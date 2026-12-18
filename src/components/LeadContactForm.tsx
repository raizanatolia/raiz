import React, { useState } from 'react';
import {
  FORMSUBMIT_CONFIG,
  ORGANIZACION_EXPERIENCIA_OPTIONS,
  PERSONA_SELECTION_OPTIONS,
  submitInquiry,
  resolveFormTransport,
  buildMailtoFallbackUrl,
  buildWhatsAppFallbackUrl,
} from '../config/forms';
import { useFormRequestId } from '../lib/useFormRequestId';
import { PageId } from '../data/content';
import ConsentCheckboxes from './ConsentCheckboxes';
import TurnstileWidget from './TurnstileWidget';
import { CheckCircle2, ShieldCheck, Clock, UserCheck, ChevronDown, Loader2, AlertCircle, ArrowLeft, RefreshCw, Send, Mail, MessageCircle } from 'lucide-react';

export type LeadFormVariant = 'persona' | 'organizacion';

interface LeadContactFormProps {
  variant: LeadFormVariant;
  id?: string;
  className?: string;
  onNavigate?: (page: PageId) => void;
}

type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error' | 'activation_pending';

export default function LeadContactForm({
  variant,
  id,
  className = '',
  onNavigate,
}: LeadContactFormProps) {
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [selection, setSelection] = useState('');
  const [notes, setNotes] = useState('');
  const [honey, setHoney] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);

  const isPersona = variant === 'persona';
  const maxNotesLength = isPersona ? 1000 : 2000;

  const { getRequestId, rotateRequestId } = useFormRequestId(
    JSON.stringify({
      variant,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      organization: isPersona ? '' : organization.trim(),
      selection,
      notes: notes.trim(),
      privacyConsent,
      marketingConsent,
    })
  );

  // Status & errors
  const [status, setStatus] = useState<SubmissionStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Configuration per variant
  const config = isPersona
    ? {
        eyebrow: 'UN PRIMER PASO',
        title: 'Tu siguiente capítulo puede comenzar con una conversación.',
        description:
          'No necesitas tener todas las respuestas. Cuéntame un poco sobre tu momento y exploremos juntas cómo podría acompañarte.',
        ctaText: 'Enviar consulta',
        selectLabel: '¿Qué te gustaría explorar?',
        selectPlaceholder: 'Selecciona lo que resuena hoy contigo...',
        selectOptions: [...PERSONA_SELECTION_OPTIONS],
        notesLabel: '¿Hay algo que quieras contarme? (Opcional)',
        notesPlaceholder: 'Puedes contarme brevemente qué te gustaría cambiar o comprender...',
        trustItems: [
          {
            icon: UserCheck,
            title: 'Atención personalizada',
            desc: 'Anatolia responde personalmente a cada mensaje recibido.',
          },
          {
            icon: ShieldCheck,
            title: 'Privacidad y confidencialidad',
            desc: 'Tus datos se tratan con estricta reserva profesional y conforme a la ley.',
          },
          {
            icon: Clock,
            title: 'Sin compromisos',
            desc: 'Un primer intercambio por correo para conocernos y orientar tu proceso.',
          },
        ],
      }
    : {
        eyebrow: 'CONSTRUYAMOS ALGO JUNTOS',
        title: 'Cada organización tiene una historia. Conversemos sobre la tuya.',
        description:
          'Cuéntame brevemente qué experiencia estás buscando para tu equipo y exploremos una propuesta que responda a su realidad.',
        ctaText: 'Enviar solicitud',
        selectLabel: '¿Qué tipo de experiencia buscan?',
        selectPlaceholder: 'Selecciona una modalidad o formato...',
        selectOptions: [...ORGANIZACION_EXPERIENCIA_OPTIONS],
        notesLabel: 'Cuéntame brevemente qué necesitan (Opcional)',
        notesPlaceholder: 'Objetivo del equipo, cantidad aproximada de participantes, tiempos previstos...',
        trustItems: [
          {
            icon: UserCheck,
            title: 'Diseño a medida',
            desc: 'Propuestas construidas según los desafíos culturales de tu equipo.',
          },
          {
            icon: ShieldCheck,
            title: 'Confidencialidad institucional',
            desc: 'Resguardo profesional del contexto y necesidades de tu entidad.',
          },
          {
            icon: Clock,
            title: 'Respuesta ágil',
            desc: 'Coordinamos una conversación inicial por correo o videollamada.',
          },
        ],
      };

  // Validation logic
  const validateEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedOrg = organization.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      newErrors.name = isPersona
        ? 'Por favor, indícame cómo te llamas (mínimo 2 caracteres).'
        : 'Por favor, ingresa tu nombre y apellido (mínimo 2 caracteres).';
    }

    if (!isPersona && (trimmedOrg.length < 2 || trimmedOrg.length > 150)) {
      newErrors.organization = 'Por favor, ingresa el nombre de la empresa u organización.';
    }

    if (!trimmedEmail || trimmedEmail.length > 254) {
      newErrors.email = 'Por favor, ingresa un correo electrónico de contacto.';
    } else if (!validateEmail(trimmedEmail)) {
      newErrors.email = 'Por favor, ingresa un correo electrónico válido (ej. nombre@dominio.com).';
    }

    if (!selection) {
      newErrors.selection = isPersona
        ? 'Por favor, selecciona qué te gustaría explorar.'
        : 'Por favor, selecciona qué tipo de experiencia buscan.';
    }

    if (!privacyConsent) {
      newErrors.privacyConsent = 'Es necesario aceptar la política de privacidad para enviar tu mensaje.';
    }

    if (resolveFormTransport(variant) !== 'legacy' && !turnstileToken) {
      newErrors.turnstile = 'Completa la verificación de seguridad antes de enviar tu mensaje.';
    }

    return newErrors;
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const currentErrors = validate();
    setErrors((prev) => ({
      ...prev,
      [field]: currentErrors[field] || '',
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'submitting') return;

    // Spam honeypot trap: silently succeed without hitting the API
    if (honey.trim().length > 0) {
      setStatus('success');
      return;
    }

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setTouched({
        name: true,
        email: true,
        organization: true,
        selection: true,
      });

      const firstErrorField = Object.keys(validationErrors)[0];
      if (firstErrorField !== 'turnstile') {
        const targetId =
          firstErrorField === 'privacyConsent'
            ? `${variant}-privacy-consent`
            : `${variant}-${firstErrorField}`;
        document.getElementById(targetId)?.focus();
      }
      return;
    }

    setErrors({});
    setStatus('submitting');
    setErrorMessage('');

    const requestId = getRequestId();
    const result = await submitInquiry(
      {
        variant,
        requestId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        ...(isPersona
          ? {
              selection,
              ...(notes.trim() ? { notes: notes.trim() } : {}),
            }
          : {
              organizacion: organization.trim(),
              experiencia: selection,
              ...(notes.trim() ? { message: notes.trim() } : {}),
            }),
        privacyConsent: true,
        marketingConsent,
        turnstileToken,
        originPage: isPersona ? '/personas/' : '/organizaciones/',
        website: '',
      },
      { requestId }
    );

    if (result.ok) {
      setStatus('success');
      setName('');
      setEmail('');
      setOrganization('');
      setSelection('');
      setNotes('');
      setHoney('');
      setPrivacyConsent(false);
      setMarketingConsent(false);
      setTurnstileToken('');
      setTurnstileResetSignal((prev) => prev + 1);
      setTouched({});
      setErrors({});
      rotateRequestId();
    } else if (result.activationPending) {
      setStatus('activation_pending');
    } else {
      if (result.needsNewRequestId) {
        rotateRequestId();
      }
      if (result.needsTurnstileReset) {
        setTurnstileToken('');
        setTurnstileResetSignal((prev) => prev + 1);
      }
      setStatus('error');
      setErrorMessage(
        `${result.message || 'No se pudo completar el envío automático.'} Tus datos permanecen en el formulario. También puedes escribirnos directamente por WhatsApp o correo:`
      );
    }
  };

  const fallbackMailto = buildMailtoFallbackUrl(
    FORMSUBMIT_CONFIG.subjects[variant],
    `Hola Anatolia,\n\nTe escribo desde la sección ${isPersona ? 'Personas' : 'Organizaciones'} de RAÍZ para realizar una consulta.\n`
  );
  const fallbackWhatsApp = buildWhatsAppFallbackUrl(
    `Hola Anatolia, te escribo desde RAÍZ (${isPersona ? 'Personas' : 'Organizaciones'}) para hacerte una consulta.`
  );

  const handleReset = () => {
    setName('');
    setEmail('');
    setOrganization('');
    setSelection('');
    setNotes('');
    setHoney('');
    setPrivacyConsent(false);
    setMarketingConsent(false);
    setTurnstileToken('');
    setTurnstileResetSignal((prev) => prev + 1);
    setErrors({});
    setTouched({});
    setStatus('idle');
    setErrorMessage('');
    rotateRequestId();
  };

  const handleGoHome = () => {
    if (onNavigate) {
      onNavigate('home');
    } else {
      window.history.pushState(null, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section id={id} className={`scroll-mt-28 py-16 sm:py-20 ${className}`}>
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="bg-[#FAF7F2] rounded-3xl border border-[#363D28]/15 p-7 sm:p-10 lg:p-12 shadow-xs transition-all">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Context & Editorial Copy */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-3.5">
                  <span className="w-6 h-[1.5px] bg-[#7A5F2B]" aria-hidden="true" />
                  <span className="text-xs font-sans tracking-[0.24em] uppercase text-[#7A5F2B] font-semibold">
                    {config.eyebrow}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-normal text-[#363D28] leading-[1.18] tracking-tight mb-4">
                  {config.title}
                </h2>

                <p className="text-sm sm:text-base font-sans text-[#363D28]/80 font-light leading-relaxed mb-8">
                  {config.description}
                </p>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-[#363D28]/10 space-y-4">
                {config.trustItems.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#363D28]/5 flex items-center justify-center text-[#363D28] shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 stroke-[1.8]" />
                      </div>
                      <div>
                        <h4 className="text-xs font-sans font-semibold uppercase tracking-wider text-[#363D28]">
                          {item.title}
                        </h4>
                        <p className="text-xs font-sans text-[#363D28]/70 font-light leading-normal">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Interactive Form or States */}
            <div className="lg:col-span-7">
              {status === 'success' ? (
                /* Success Screen (Exact requested text) */
                <div className="bg-[#F2EBDD] rounded-2xl border border-[#363D28]/15 p-7 sm:p-10 text-center animate-in fade-in duration-300">
                  <div className="w-14 h-14 rounded-full bg-[#363D28] text-[#F2EBDD] flex items-center justify-center mx-auto mb-5 shadow-xs">
                    <CheckCircle2 className="w-7 h-7 stroke-[2]" />
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-serif font-normal text-[#363D28] mb-3">
                    ¡Gracias por escribirnos!
                  </h3>

                  <p className="text-sm sm:text-base font-sans text-[#363D28]/85 font-light leading-relaxed max-w-md mx-auto mb-8">
                    Hemos recibido tu mensaje. Nos pondremos en contacto contigo a través del correo que nos compartiste.
                  </p>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleGoHome}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-xs sm:text-sm font-semibold tracking-wider uppercase bg-[#363D28] text-[#F2EBDD] hover:bg-[#222719] transition-all shadow-xs"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Volver al inicio</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs font-sans text-[#363D28]/75 hover:text-[#363D28] transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Enviar otro mensaje</span>
                    </button>
                  </div>
                </div>
              ) : status === 'activation_pending' ? (
                /* FormSubmit Activation Notice */
                <div className="bg-[#FAF7F2] rounded-2xl border border-[#7A5F2B]/40 p-7 sm:p-9 text-left animate-in fade-in duration-300">
                  <div className="w-12 h-12 rounded-full bg-[#7A5F2B]/15 text-[#7A5F2B] flex items-center justify-center mb-4">
                    <Clock className="w-6 h-6 stroke-[2]" />
                  </div>

                  <h3 className="text-xl sm:text-2xl font-serif font-normal text-[#363D28] mb-2">
                    Activación de recepción pendiente
                  </h3>

                  <p className="text-sm font-sans text-[#363D28]/85 font-light leading-relaxed mb-4">
                    FormSubmit ha recibido la primera solicitud y ha enviado un correo de confirmación a{' '}
                    <strong className="font-semibold text-[#363D28]">{FORMSUBMIT_CONFIG.recipientEmail}</strong> para
                    autorizar la entrega de formularios.
                  </p>

                  <p className="text-xs font-sans text-[#363D28]/75 leading-relaxed mb-6">
                    Por favor, confirma la activación en la bandeja de entrada para que las respuestas comiencen a llegar
                    directamente.
                  </p>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#363D28] text-[#F2EBDD]"
                  >
                    <span>Entendido</span>
                  </button>
                </div>
              ) : (
                /* Primary Form */
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="bg-[#F2EBDD]/60 rounded-2xl border border-[#363D28]/12 p-6 sm:p-8 space-y-5"
                >
                  {/* Anti-spam honeypot field (hidden from legitimate users) */}
                  <div style={{ display: 'none' }} aria-hidden="true">
                    <label htmlFor={`${variant}-honey`}>No completar este campo</label>
                    <input
                      id={`${variant}-honey`}
                      type="text"
                      name="website"
                      value={honey}
                      onChange={(e) => setHoney(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  {/* Error Notification Banner with instant direct channels */}
                  {status === 'error' && (
                    <div
                      role="alert"
                      className="p-4 rounded-xl bg-amber-50/95 border border-amber-300 text-[#222918] text-xs sm:text-sm font-sans space-y-3 animate-in fade-in"
                    >
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold mb-0.5">No pudimos completar el envío</p>
                          <p className="text-[#363D28]/85 font-light text-xs leading-relaxed">{errorMessage}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 pl-8">
                        <a
                          href={fallbackWhatsApp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-[#363D28] text-[#FAF7F2] hover:bg-[#222719] transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Enviar por WhatsApp</span>
                        </a>
                        <a
                          href={fallbackMailto}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider border border-[#363D28]/30 text-[#363D28] hover:bg-[#363D28]/10 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Abrir en mi correo</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Name field */}
                  <div>
                    <label
                      htmlFor={`${variant}-name`}
                      className="block text-xs font-sans uppercase tracking-wider text-[#363D28] font-semibold mb-1.5"
                    >
                      {isPersona ? '¿Cómo te llamas? *' : 'Nombre y apellido *'}
                    </label>
                    <input
                      id={`${variant}-name`}
                      name="name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      onBlur={() => handleBlur('name')}
                      placeholder={isPersona ? 'Tu nombre' : 'Tu nombre y apellido'}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? `${variant}-name-error` : undefined}
                      disabled={status === 'submitting'}
                      className={`w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#FAF7F2] text-[#363D28] placeholder-[#363D28]/40 text-sm transition-all focus:outline-none focus:ring-2 ${
                        errors.name
                          ? 'border border-red-500/80 focus:ring-red-400'
                          : 'border border-[#363D28]/20 focus:ring-[#363D28] focus:border-transparent'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id={`${variant}-name-error`}
                        role="alert"
                        className="mt-1.5 text-xs text-red-700 font-sans"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Organization field (Only for organizaciones) */}
                  {!isPersona && (
                    <div>
                      <label
                        htmlFor={`${variant}-organization`}
                        className="block text-xs font-sans uppercase tracking-wider text-[#363D28] font-semibold mb-1.5"
                      >
                        Empresa u organización *
                      </label>
                      <input
                        id={`${variant}-organization`}
                        name="organizacion"
                        type="text"
                        required
                        maxLength={150}
                        value={organization}
                        onChange={(e) => {
                          setOrganization(e.target.value);
                          if (errors.organization) setErrors((prev) => ({ ...prev, organization: '' }));
                        }}
                        onBlur={() => handleBlur('organization')}
                        placeholder="Nombre de tu organización o empresa"
                        aria-invalid={Boolean(errors.organization)}
                        aria-describedby={errors.organization ? `${variant}-organization-error` : undefined}
                        disabled={status === 'submitting'}
                        className={`w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#FAF7F2] text-[#363D28] placeholder-[#363D28]/40 text-sm transition-all focus:outline-none focus:ring-2 ${
                          errors.organization
                            ? 'border border-red-500/80 focus:ring-red-400'
                            : 'border border-[#363D28]/20 focus:ring-[#363D28] focus:border-transparent'
                        }`}
                      />
                      {errors.organization && (
                        <p
                          id={`${variant}-organization-error`}
                          role="alert"
                          className="mt-1.5 text-xs text-red-700 font-sans"
                        >
                          {errors.organization}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Email field */}
                  <div>
                    <label
                      htmlFor={`${variant}-email`}
                      className="block text-xs font-sans uppercase tracking-wider text-[#363D28] font-semibold mb-1.5"
                    >
                      {isPersona ? 'Correo electrónico *' : 'Correo corporativo *'}
                    </label>
                    <input
                      id={`${variant}-email`}
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                      }}
                      onBlur={() => handleBlur('email')}
                      placeholder={isPersona ? 'tu.correo@ejemplo.com' : 'tu.nombre@empresa.com'}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? `${variant}-email-error` : undefined}
                      disabled={status === 'submitting'}
                      className={`w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#FAF7F2] text-[#363D28] placeholder-[#363D28]/40 text-sm transition-all focus:outline-none focus:ring-2 ${
                        errors.email
                          ? 'border border-red-500/80 focus:ring-red-400'
                          : 'border border-[#363D28]/20 focus:ring-[#363D28] focus:border-transparent'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id={`${variant}-email-error`}
                        role="alert"
                        className="mt-1.5 text-xs text-red-700 font-sans"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Selection / Dropdown field */}
                  <div>
                    <label
                      htmlFor={`${variant}-selection`}
                      className="block text-xs font-sans uppercase tracking-wider text-[#363D28] font-semibold mb-1.5"
                    >
                      {config.selectLabel} *
                    </label>
                    <div className="relative">
                      <select
                        id={`${variant}-selection`}
                        name="selection"
                        required
                        value={selection}
                        onChange={(e) => {
                          setSelection(e.target.value);
                          if (errors.selection) setErrors((prev) => ({ ...prev, selection: '' }));
                        }}
                        onBlur={() => handleBlur('selection')}
                        aria-invalid={Boolean(errors.selection)}
                        aria-describedby={errors.selection ? `${variant}-selection-error` : undefined}
                        disabled={status === 'submitting'}
                        className={`w-full min-h-[48px] px-4 py-3 pr-10 rounded-xl bg-[#FAF7F2] text-[#363D28] text-sm appearance-none transition-all focus:outline-none focus:ring-2 cursor-pointer ${
                          !selection ? 'text-[#363D28]/50' : 'text-[#363D28]'
                        } ${
                          errors.selection
                            ? 'border border-red-500/80 focus:ring-red-400'
                            : 'border border-[#363D28]/20 focus:ring-[#363D28] focus:border-transparent'
                        }`}
                      >
                        <option value="" disabled>
                          {config.selectPlaceholder}
                        </option>
                        {config.selectOptions.map((opt) => (
                          <option key={opt} value={opt} className="text-[#363D28] bg-[#FAF7F2] py-1">
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#363D28]/60 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                    {errors.selection && (
                      <p
                        id={`${variant}-selection-error`}
                        role="alert"
                        className="mt-1.5 text-xs text-red-700 font-sans"
                      >
                        {errors.selection}
                      </p>
                    )}
                  </div>

                  {/* Notes / Textarea */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor={`${variant}-notes`}
                        className="block text-xs font-sans uppercase tracking-wider text-[#363D28] font-semibold"
                      >
                        {config.notesLabel}
                      </label>
                      <span
                        id={`${variant}-counter`}
                        className="text-[11px] font-sans text-[#363D28]/60"
                      >
                        {notes.length} / {maxNotesLength}
                      </span>
                    </div>
                    <textarea
                      id={`${variant}-notes`}
                      name="notes"
                      rows={3}
                      maxLength={maxNotesLength}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={config.notesPlaceholder}
                      aria-describedby={`${variant}-counter`}
                      disabled={status === 'submitting'}
                      className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#363D28]/20 text-[#363D28] placeholder-[#363D28]/40 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#363D28] focus:border-transparent transition-all"
                    />
                  </div>

                  {/* Consentimiento Afirmativo de Privacidad y Marketing Opcional */}
                  <ConsentCheckboxes
                    idPrefix={variant}
                    privacyChecked={privacyConsent}
                    onPrivacyChange={(checked) => {
                      setPrivacyConsent(checked);
                      if (errors.privacyConsent) setErrors((prev) => ({ ...prev, privacyConsent: '' }));
                    }}
                    privacyError={errors.privacyConsent}
                    marketingChecked={marketingConsent}
                    onMarketingChange={setMarketingConsent}
                    disabled={status === 'submitting'}
                    onNavigate={onNavigate}
                  />

                  {resolveFormTransport(variant) !== 'legacy' && (
                    <TurnstileWidget
                      form={variant}
                      token={turnstileToken}
                      onTokenChange={(nextToken) => {
                        setTurnstileToken(nextToken);
                        if (errors.turnstile) setErrors((prev) => ({ ...prev, turnstile: '' }));
                      }}
                      resetSignal={turnstileResetSignal}
                      disabled={status === 'submitting'}
                      error={errors.turnstile}
                    />
                  )}

                  {/* CTA Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="w-full min-h-[48px] py-3.5 px-6 rounded-full text-xs sm:text-sm font-semibold tracking-wider uppercase bg-[#363D28] text-[#F2EBDD] hover:bg-[#222719] transition-all flex items-center justify-center gap-2.5 shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#363D28] disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {status === 'submitting' ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Enviando...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 shrink-0" />
                          <span>{config.ctaText}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Privacy Notice */}
                  <div className="pt-1 text-center">
                    <p className="text-[11px] sm:text-xs font-sans text-[#363D28]/70 leading-relaxed">
                      {FORMSUBMIT_CONFIG.privacyNotice}
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
