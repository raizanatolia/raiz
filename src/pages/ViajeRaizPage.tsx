import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { PageId } from '../data/content';
import { BRAND_ASSETS } from '../data/images';
import {
  submitInquiry,
  resolveFormTransport,
  buildMailtoFallbackUrl,
  buildWhatsAppFallbackUrl,
  buildWhatsAppUrl,
  FORMSUBMIT_CONFIG,
} from '../config/forms';
import { useFormRequestId } from '../lib/useFormRequestId';
import ConsentCheckboxes from '../components/ConsentCheckboxes';
import TurnstileWidget from '../components/TurnstileWidget';
import { Mail, MapPin, Play, X, CheckCircle2, ChevronRight, HelpCircle, Target, Calendar, ExternalLink, AlertCircle, MessageCircle } from 'lucide-react';
import {
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
  ScrollParallax,
  ScrollLineDraw,
} from '../components/ScrollMotion';

interface ViajeRaizPageProps {
  onNavigate: (page: PageId) => void;
}

const PROCESS_STAGES = [
  {
    number: '01',
    title: 'Comprender tu historia',
    subtitle: 'Sesiones 1 a 4',
    description: 'Revisamos los mandatos, exigencias y automatismos desde los que has estado operando para darles sentido y desactivar culpas innecesarias.',
  },
  {
    number: '02',
    title: 'Reconocer tus recursos',
    subtitle: 'Sesiones 5 a 8',
    description: 'Evaluamos tu energía vital, perspectiva, gestión emocional y límites cotidianos a través del Mapa RAÍZ y ejercicios de tu Bitácora.',
  },
  {
    number: '03',
    title: 'Elegir y construir',
    subtitle: 'Sesiones 9 a 12',
    description: 'Diseñamos acuerdos reales y sostenibles para tu vida cotidiana, profesional y familiar, alineados con la vida que verdaderamente deseas.',
  },
];

const VIAJE_FAQS = [
  {
    question: '¿Cuánto dura exactamente el programa Viaje RAÍZ?',
    answer: 'Consta de 12 sesiones individuales distribuidas a lo largo de 3 meses. Este tiempo permite profundizar sin prisa y asentar cambios reales en tu vida cotidiana.',
  },
  {
    question: '¿Las sesiones son individuales o grupales?',
    answer: 'Es un programa 100% individual y personalizado 1 a 1 con Anatolia Zapata. Todo el espacio está enfocado en tu historia, tus prioridades y tu ritmo.',
  },
  {
    question: '¿Cómo funciona la Bitácora y el Kit de Bienvenida?',
    answer: 'Si te encuentras en Perú, recibirás en tu domicilio la versión física de la Bitácora RAÍZ junto con tu Kit de Bienvenida. Si estás en el extranjero, recibirás la versión digital interactiva de la Bitácora.',
  },
  {
    question: '¿Cómo se coordinan las sesiones de inicio y cierre presenciales en Lima?',
    answer: 'Si estás en Lima, la primera y la última sesión pueden realizarse de manera presencial en Surco o Miraflores. El resto de las sesiones se realizan vía videollamada. Si estás en regiones u otro país, el proceso es 100% online.',
  },
];

const BASE_PRICE = 1200;

const BASE_INCLUSIONS = [
  '12 sesiones individuales 1 a 1 de 60 min con Anatolia Zapata',
  'Diagnóstico profundo inicial con el Mapa RAÍZ',
  'Bitácora RAÍZ (física para Perú / digital interactiva para el exterior)',
  'Kit de Bienvenida exclusivo para iniciar tu proceso (Perú)',
  'Acompañamiento reflexivo y soporte entre sesiones por WhatsApp',
  'Grabación o síntesis de acuerdos para cada una de tus 12 sesiones',
];

export default function ViajeRaizPage({ onNavigate }: ViajeRaizPageProps) {
  const VIAJE_VIDEO_ID = '7L5fM4O1euY';
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [thumbQuality, setThumbQuality] = useState<'maxresdefault' | 'hqdefault'>('maxresdefault');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [honey, setHoney] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { getRequestId, rotateRequestId } = useFormRequestId(
    JSON.stringify({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      notes: notes.trim(),
      privacyConsent,
      marketingConsent,
    })
  );
  const videoTriggerRef = useRef<HTMLButtonElement>(null);
  const videoCloseButtonRef = useRef<HTMLButtonElement>(null);

  const thumbnailUrl = `https://i.ytimg.com/vi/${VIAJE_VIDEO_ID}/${thumbQuality}.jpg`;

  const fallbackToHq = useCallback(() => {
    setThumbQuality((prev) => (prev === 'maxresdefault' ? 'hqdefault' : prev));
  }, []);

  const handleCloseVideoModal = useCallback(() => {
    setIsVideoModalOpen(false);
    requestAnimationFrame(() => {
      videoTriggerRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!isVideoModalOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = requestAnimationFrame(() => {
      videoCloseButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseVideoModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVideoModalOpen, handleCloseVideoModal]);

  // Estado del configurador adaptado exclusivamente a los 3 servicios:
  // 1. Plan Base: US$1,200 (marcado por defecto con 12 sesiones)
  // 2. Una sesión estratégica: cambia a US$1,350
  // 3. Dos sesiones de seguimiento: cambia a US$1,600
  const [addonAccion, setAddonAccion] = useState(false);
  const [addonContinuidad, setAddonContinuidad] = useState(false);

  const toggleAccion = () => {
    if (addonContinuidad) {
      setAddonContinuidad(false);
      setAddonAccion(false);
    } else {
      setAddonAccion((prev) => !prev);
    }
  };

  const toggleContinuidad = () => {
    if (!addonContinuidad) {
      setAddonContinuidad(true);
      setAddonAccion(true);
    } else {
      setAddonContinuidad(false);
      setAddonAccion(true);
    }
  };

  const handleSelectPreset = (preset: 'base' | 'accion' | 'continuidad') => {
    if (preset === 'base') {
      setAddonAccion(false);
      setAddonContinuidad(false);
    } else if (preset === 'accion') {
      setAddonAccion(true);
      setAddonContinuidad(false);
    } else if (preset === 'continuidad') {
      setAddonAccion(true);
      setAddonContinuidad(true);
    }
  };

  const currentPlan = useMemo(() => {
    if (addonContinuidad) {
      return {
        id: 'continuidad',
        name: 'Viaje RAÍZ Continuidad',
        badge: 'Continuidad y consolidación',
        price: 1600,
        breakdown: 'Base: US$1,200 + Estratégica y Seguimiento: US$400',
        description: 'Todo lo anterior + dos sesiones de seguimiento: una a los 6 meses y otra a los 12 meses.',
        ctaText: 'QUIERO SEGUIR CULTIVANDO MI RAÍZ →',
        whatsAppMessage:
          '¡Hola Anatolia! Quiero comenzar mi Viaje RAÍZ Continuidad (12 sesiones individuales + sesión estratégica + 2 sesiones de seguimiento a los 6 y 12 meses) por US$1,600. Quisiera coordinar mi agenda.',
      };
    }
    if (addonAccion) {
      return {
        id: 'accion',
        name: 'Viaje RAÍZ + Acción',
        badge: 'Experiencia ampliada',
        price: 1350,
        breakdown: 'Base: US$1,200 + Sesión estratégica: US$150',
        description: '12 sesiones individuales + una sesión estratégica para convertir tus descubrimientos en un plan de acción 10-10-10-1.',
        ctaText: 'QUIERO PASAR A LA ACCIÓN →',
        whatsAppMessage:
          '¡Hola Anatolia! Quiero comenzar mi Viaje RAÍZ + Acción (12 sesiones individuales + una sesión estratégica para plan de acción 10-10-10-1) por US$1,350. Quisiera coordinar mi agenda.',
      };
    }
    return {
      id: 'base',
      name: 'Viaje RAÍZ',
      badge: 'Marcado por defecto',
      price: 1200,
      breakdown: 'Base: US$1,200 (12 sesiones individuales)',
      description: '12 sesiones individuales para comprender tu historia y elegir qué quieres construir.',
      ctaText: 'QUIERO COMENZAR MI VIAJE RAÍZ →',
      whatsAppMessage:
        '¡Hola Anatolia! Quiero comenzar mi Viaje RAÍZ (12 sesiones individuales) por US$1,200. Quisiera coordinar mi agenda.',
    };
  }, [addonAccion, addonContinuidad]);

  const whatsAppCheckoutUrl = buildWhatsAppUrl(currentPlan.whatsAppMessage);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (honey.trim().length > 0) {
      setFormSubmitted(true);
      return;
    }

    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedNotes = notes.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      nextErrors.name = 'Por favor, indícanos tu nombre (entre 2 y 100 caracteres).';
    }
    if (!trimmedEmail || trimmedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      nextErrors.email = 'Por favor, ingresa un correo electrónico válido.';
    }
    if (trimmedNotes.length < 2 || trimmedNotes.length > 2000) {
      nextErrors.notes = 'Cuéntanos brevemente qué te motiva a realizar este proceso.';
    }
    if (!privacyConsent) {
      nextErrors.privacyConsent = 'Debes aceptar la Política de Privacidad para enviar tu consulta.';
    }
    if (resolveFormTransport('viaje') !== 'legacy' && !turnstileToken) {
      nextErrors.turnstile = 'Completa la verificación de seguridad antes de enviar tu consulta.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      if (firstKey !== 'turnstile') {
        const focusId =
          firstKey === 'privacyConsent'
            ? 'viaje-privacy-consent'
            : `viaje-${firstKey}`;
        document.getElementById(focusId)?.focus();
      }
      return;
    }

    setFieldErrors({});
    setFormError('');
    setIsSubmitting(true);

    const requestId = getRequestId();
    const result = await submitInquiry(
      {
        variant: 'viaje',
        requestId,
        name: trimmedName,
        email: trimmedEmail.toLowerCase(),
        message: trimmedNotes,
        privacyConsent: true,
        marketingConsent,
        turnstileToken,
        originPage: '/viaje-raiz/',
        website: '',
      },
      { requestId }
    );

    setIsSubmitting(false);
    if (result.ok) {
      setFormSubmitted(true);
      setName('');
      setEmail('');
      setNotes('');
      setHoney('');
      setPrivacyConsent(false);
      setMarketingConsent(false);
      setTurnstileToken('');
      setTurnstileResetSignal((prev) => prev + 1);
      rotateRequestId();
    } else {
      if (result.needsNewRequestId) {
        rotateRequestId();
      }
      if (result.needsTurnstileReset) {
        setTurnstileToken('');
        setTurnstileResetSignal((prev) => prev + 1);
      }
      setFormError(
        `${result.message || 'No se pudo enviar automáticamente.'} Tu mensaje sigue guardado aquí. También puedes escribirnos directamente:`
      );
    }
  };

  const handleCtaClick = () => {
    const pricingElem = document.getElementById('opciones-inversion');
    if (pricingElem) {
      pricingElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#FAF7F2] text-[#222918] font-sans min-h-screen">
      {/* ------------------------------------------------------------- */}
      {/* SECCIÓN 1: HERO VIAJE RAÍZ (Fiel a Panel 1 de Referencia)    */}
      {/* ------------------------------------------------------------- */}
      <section className="relative pt-28 pb-8 md:pt-36 md:pb-0 px-5 sm:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-8 items-end">
          {/* Columna Izquierda: Textos y titulares */}
          <ScrollReveal immediate delay={0.04} distance={20} className="md:col-span-6 lg:col-span-6 space-y-5 text-left pb-4 md:pb-12">
            {/* Eyebrow */}
            <div className="inline-block">
              <span className="text-xs sm:text-sm font-sans font-semibold tracking-[0.2em] uppercase text-[#363D28] block mb-1">
                MÉTODO RAÍZ · ANATOLIA ZAPATA
              </span>
              <div className="w-14 h-[2px] bg-[#A18347]" />
            </div>

            {/* Título Principal con brocha verde claro / lima */}
            <div className="relative inline-block">
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black font-sans tracking-tight text-[#222918] uppercase leading-none">
                VIAJE RAÍZ
              </h1>
              {/* Lime brush underline graphic effect */}
              <div className="w-full h-3 sm:h-3.5 bg-[#D3E07C] rounded-full mt-1.5 opacity-90 -skew-x-6" />
            </div>

            {/* Titular Impactante */}
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black font-sans text-[#222918] leading-[1.15] tracking-tight uppercase pt-2">
              ERES ADULTA Y AHORA ERES TÚ QUIEN CUIDA A QUIENES AMAS.
            </h2>

            {/* Párrafo narrativo */}
            <p className="text-base sm:text-lg text-[#363D28]/90 font-normal leading-relaxed max-w-xl">
              Jurabas que, cuando llegara ese momento, serías la máster de tu vida. La que tendría las respuestas, sabría qué hacer y tendría todo bajo control.
            </p>

            {/* Callout destacado en verde lima redondeado (exacto a la referencia) */}
            <div className="inline-block bg-[#D3E07C] text-[#222918] font-bold text-base sm:text-lg p-4 sm:p-5 rounded-2xl shadow-2xs leading-snug max-w-xl">
              Pero nadie te dijo que la adultez venía con cero manual, ¿verdad?
            </div>
          </ScrollReveal>

          {/* Columna Derecha: Foto de Anatolia Zapata integrada sin recorte forzado */}
          <div className="md:col-span-6 lg:col-span-6 flex justify-center md:justify-end items-end self-end">
            <ScrollParallax offset={12} className="relative w-full max-w-md sm:max-w-lg md:max-w-none flex justify-center md:justify-end">
              <img
                src={BRAND_ASSETS.heroViajeRaizImage}
                alt="Anatolia Zapata · Creadora del Método RAÍZ"
                className="w-full max-h-[460px] sm:max-h-[540px] lg:max-h-[600px] object-contain object-bottom select-none drop-shadow-sm"
              />
            </ScrollParallax>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECCIÓN 2: VIDEO Y MANIFIESTO (Fiel a Panel 2 de Referencia) */}
      {/* ------------------------------------------------------------- */}
      <section className="py-14 md:py-20 px-5 sm:px-8 bg-[#FAF7F2] border-t border-[#363D28]/10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Header del Video con Badge \ VIDEO / y chispas */}
          <ScrollReveal distance={20} className="space-y-3">
            {/* Pill de \ VIDEO / */}
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-base font-bold text-[#222918] select-none -rotate-12">\</span>
              <span className="bg-[#D3E07C] text-[#222918] px-5 py-1.5 rounded-full font-black text-xs uppercase tracking-widest shadow-2xs">
                VIDEO
              </span>
              <span className="font-mono text-base font-bold text-[#222918] select-none rotate-12">/</span>
            </div>

            {/* Título con pill rosa 2:27 */}
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight uppercase text-[#222918] leading-tight">
              Conoce el Viaje RAÍZ<br />
              <span className="inline-flex items-center gap-2.5 mt-1 justify-center flex-wrap">
                <span>por dentro</span>
                <span className="inline-block bg-[#FFD6E8] text-[#222918] px-5 py-1 rounded-full font-black text-2xl sm:text-3xl md:text-4xl align-middle shadow-2xs tabular-nums">
                  2:27
                </span>
              </span>
            </h2>
          </ScrollReveal>

          {/* Card de Video vertical 9:16 centrado con portada real de YouTube */}
          <ScrollReveal variant="scale" delay={0.08} className="relative max-w-[300px] sm:max-w-[340px] md:max-w-[360px] mx-auto my-4">
            <button
              ref={videoTriggerRef}
              type="button"
              onClick={() => setIsVideoModalOpen(true)}
              className="w-full aspect-[9/16] text-left block group relative rounded-3xl overflow-hidden shadow-lg border border-[#363D28]/15 cursor-pointer bg-[#140B1A] transition-transform hover:scale-[1.01] focus:outline-none focus:ring-2 focus:ring-[#5A6836] focus:ring-offset-4 focus:ring-offset-[#FAF7F2]"
              aria-label="Ver video: Conoce el Viaje RAÍZ por dentro, 2 minutos y 27 segundos"
            >
              {/* Miniatura vertical real del Short (object-cover recorta únicamente las bandas laterales del lienzo horizontal) */}
              <img
                src={thumbnailUrl}
                alt="Portada del video Conoce el Viaje RAÍZ en 2 minutos con Anatolia Zapata"
                onError={fallbackToHq}
                onLoad={(e) => {
                  if (thumbQuality === 'maxresdefault' && e.currentTarget.naturalWidth <= 120) {
                    fallbackToHq();
                  }
                }}
                className="absolute inset-0 w-full h-full object-cover object-center opacity-95 group-hover:opacity-100 transition-opacity"
              />

              {/* Controles centrados sobre la zona del público para dejar legibles el titular superior y el logo RAÍZ inferior */}
              <div className="absolute top-[74%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-2.5 whitespace-nowrap">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/95 rounded-full flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform shrink-0">
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 text-[#222918] fill-[#222918] ml-0.5" />
                </div>
                <span className="bg-[#222918]/90 text-[#FAF7F2] text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg border border-white/15 backdrop-blur-xs tabular-nums">
                  Ver video · 2:27
                </span>
              </div>
            </button>

            {/* Chispas decorativas a la derecha del video (//) */}
            <div className="hidden sm:block absolute -right-8 bottom-10 text-[#222918] text-xl font-mono tracking-tighter select-none font-black opacity-80">
              //
            </div>
          </ScrollReveal>

          {/* Manifiesto y Reflexión */}
          <ScrollReveal delay={0.1} distance={20} className="pt-2 max-w-2xl mx-auto space-y-4">
            {/* Destacado Verde Lima */}
            <div className="bg-[#D3E07C] text-[#222918] font-bold text-base sm:text-lg md:text-xl py-3 px-6 rounded-2xl md:rounded-full inline-block text-center shadow-2xs leading-snug">
              Creo que desarrollarte y cuidar a quienes amas no deberían ser caminos opuestos.
            </div>

            {/* Texto con pill rosa final y chispas */}
            <div className="text-base sm:text-lg text-[#363D28] leading-relaxed font-normal">
              <p>Porque una cosa es vivir reaccionando a todo lo que pasa</p>
              <div className="relative inline-flex items-center gap-2 mt-1 flex-wrap justify-center">
                <span>y otra es detenerte a pensar:</span>
                <span className="inline-block bg-[#FFD6E8] text-[#222918] font-bold px-4 py-1 rounded-full text-sm sm:text-base shadow-2xs">
                  ¿estoy eligiendo la vida que quiero construir?
                </span>
                <span className="text-[#222918] font-mono font-bold text-sm select-none">//</span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECCIÓN 3: ¿QUÉ PASA EN VIAJE RAÍZ? (Fiel a Panel 3 Ref)      */}
      {/* ------------------------------------------------------------- */}
      <section className="py-16 md:py-24 px-5 sm:px-8 max-w-6xl mx-auto border-t border-[#363D28]/10">
        <div className="text-center space-y-12">
          {/* Header de la sección con chispas */}
          <ScrollReveal distance={20} className="relative inline-block text-center">
            {/* ¿QUE PASA EN con chispas a la derecha */}
            <div className="relative inline-flex items-center justify-center">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase text-[#222918] tracking-tight">
                ¿QUÉ PASA EN
              </h2>
              {/* Chispas decorativas arriba a la derecha */}
              <div className="absolute -top-3 sm:-top-4 -right-9 text-[#222918] text-lg sm:text-xl font-mono tracking-tighter opacity-85 select-none font-bold">
                ///
              </div>
            </div>

            {/* VIAJE RAÍZ? dentro de bubble verde lima orgánico */}
            <div className="mt-2 block">
              <div className="inline-block bg-[#D3E07C] px-8 py-2 sm:py-2.5 rounded-[2rem] shadow-xs">
                <span className="text-3xl sm:text-4xl md:text-5xl font-black uppercase text-[#222918] tracking-tight">
                  VIAJE RAÍZ?
                </span>
              </div>
              {/* Línea curva sutil de brocha debajo */}
              <ScrollLineDraw className="w-4/5 mx-auto h-[3px] bg-[#D3E07C] rounded-full mt-1.5 opacity-90" delay={0.2} />
            </div>
          </ScrollReveal>

          {/* 3 Columnas continuas con divisores verticales */}
          <ScrollStaggerGroup
            staggerDelay={0.12}
            className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#363D28]/15 pt-4 max-w-5xl mx-auto items-stretch"
          >
            {/* Columna 1: 12 SESIONES ONLINE */}
            <ScrollStaggerItem className="flex flex-col items-center justify-between text-center px-4 sm:px-6 md:px-8 py-8 md:py-2 space-y-6">
              <div className="space-y-4 flex flex-col items-center w-full">
                {/* Icono circular con chispas a la izquierda */}
                <div className="relative">
                  <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full bg-[#D3E07C] flex items-center justify-center shadow-xs">
                    {/* SVG Laptop lineal estilo dibujo de ref */}
                    <svg
                      className="w-11 h-11 text-[#222918]"
                      viewBox="0 0 48 48"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="9" y="10" width="30" height="20" rx="2.5" />
                      <line x1="15" y1="26" x2="33" y2="26" strokeWidth="2" opacity="0.6" />
                      <path d="M4 34h40l-3 4H7l-3-4z" />
                      <path d="M21 34v1a1 1 0 001 1h4a1 1 0 001-1v-1" />
                    </svg>
                  </div>
                  {/* Chispas a la izquierda del icono */}
                  <div className="absolute -top-2 -left-5 text-[#222918] font-mono text-sm sm:text-base tracking-tighter opacity-80 select-none font-bold">
                    \\\
                  </div>
                </div>

                {/* Titular tipográfico limpio */}
                <div className="space-y-1.5">
                  <h3 className="text-[#222918] font-black text-base sm:text-lg uppercase tracking-wide leading-tight">
                    12 sesiones online
                  </h3>
                  <div className="w-12 h-1 bg-[#D3E07C] rounded-full mx-auto" aria-hidden="true" />
                </div>

                {/* Subtexto */}
                <p className="text-sm sm:text-base text-[#363D28]/90 font-normal leading-relaxed max-w-xs">
                  Para comprenderte y elegir qué quieres construir.
                </p>
              </div>

              {/* Nota de modalidad */}
              <div className="w-full max-w-xs text-[#363D28]/85 text-xs font-medium pt-3 border-t border-[#363D28]/10 flex items-center justify-center gap-2 text-left">
                <MapPin className="w-3.5 h-3.5 text-[#4E5A38] shrink-0" aria-hidden="true" />
                <span className="leading-snug">Si estás en Lima: 1 sesión de inicio y cierre presencial (Surco o Miraflores).</span>
              </div>
            </ScrollStaggerItem>

            {/* Columna 2: TU BITÁCORA. TU HISTORIA. */}
            <ScrollStaggerItem className="flex flex-col items-center justify-between text-center px-4 sm:px-6 md:px-8 py-8 md:py-2 space-y-6">
              <div className="space-y-4 flex flex-col items-center w-full">
                {/* Icono circular */}
                <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full bg-[#D3E07C] flex items-center justify-center shadow-xs">
                  {/* SVG Cuaderno con espiral y líneas */}
                  <svg
                    className="w-11 h-11 text-[#222918]"
                    viewBox="0 0 48 48"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="13" y="7" width="26" height="34" rx="3" />
                    {/* Anillos espiral */}
                    <line x1="9" y1="12" x2="16" y2="12" strokeWidth="2.5" />
                    <line x1="9" y1="18" x2="16" y2="18" strokeWidth="2.5" />
                    <line x1="9" y1="24" x2="16" y2="24" strokeWidth="2.5" />
                    <line x1="9" y1="30" x2="16" y2="30" strokeWidth="2.5" />
                    <line x1="9" y1="36" x2="16" y2="36" strokeWidth="2.5" />
                    {/* Líneas de texto */}
                    <line x1="20" y1="14" x2="33" y2="14" strokeWidth="2" />
                    <line x1="20" y1="20" x2="33" y2="20" strokeWidth="2" />
                    <line x1="20" y1="26" x2="33" y2="26" strokeWidth="2" />
                    <line x1="20" y1="32" x2="28" y2="32" strokeWidth="2" />
                  </svg>
                </div>

                {/* Titular tipográfico limpio */}
                <div className="space-y-1.5">
                  <h3 className="text-[#222918] font-black text-base sm:text-lg uppercase tracking-wide leading-tight">
                    Tu Bitácora. Tu historia.
                  </h3>
                  <div className="w-12 h-1 bg-[#D3E07C] rounded-full mx-auto" aria-hidden="true" />
                </div>

                {/* Subtexto */}
                <p className="text-sm sm:text-base text-[#363D28]/90 font-normal leading-relaxed max-w-xs">
                  Un espacio para poner en papel lo que descubres, ordenar tus ideas y llevar tus aprendizajes a la vida cotidiana.
                </p>

                {/* Botón para conocer la Bitácora */}
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('bitacora-raiz');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-[#222918] text-[#FAF7F2] hover:bg-[#5A6836] transition-all shadow-2xs cursor-pointer"
                  >
                    <span>Conocer la Bitácora</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>

              {/* Nota de formato */}
              <div className="w-full max-w-xs text-[#363D28]/85 text-xs font-medium pt-3 border-t border-[#363D28]/10 text-center leading-snug">
                Perú: versión física · Fuera de Perú: versión virtual.
              </div>
            </ScrollStaggerItem>

            {/* Columna 3: TU KIT DE BIENVENIDA. */}
            <ScrollStaggerItem className="flex flex-col items-center justify-between text-center px-4 sm:px-6 md:px-8 py-8 md:py-2 space-y-6">
              <div className="space-y-4 flex flex-col items-center w-full">
                {/* Icono circular */}
                <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full bg-[#D3E07C] flex items-center justify-center shadow-xs">
                  {/* SVG Caja de regalo con lazo */}
                  <svg
                    className="w-11 h-11 text-[#222918]"
                    viewBox="0 0 48 48"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="10" y="20" width="28" height="20" rx="1.5" />
                    <rect x="7" y="14" width="34" height="6" rx="1.5" />
                    <line x1="24" y1="14" x2="24" y2="40" />
                    {/* Moño / lazo */}
                    <path d="M24 14c-2.5-4-8-5.5-9.5-2.5-1.8 3.5 4.5 6 9.5 2.5z" />
                    <path d="M24 14c2.5-4 8-5.5 9.5-2.5 1.8 3.5-4.5 6-9.5 2.5z" />
                  </svg>
                </div>

                {/* Titular tipográfico limpio */}
                <div className="space-y-1.5">
                  <h3 className="text-[#222918] font-black text-base sm:text-lg uppercase tracking-wide leading-tight">
                    Tu kit de bienvenida.
                  </h3>
                  <div className="w-12 h-1 bg-[#D3E07C] rounded-full mx-auto" aria-hidden="true" />
                </div>

                {/* Subtexto */}
                <p className="text-sm sm:text-base text-[#363D28]/90 font-normal leading-relaxed max-w-xs">
                  Porque empezar un viaje también merece algo especial.
                </p>
              </div>

              {/* Nota de alcance */}
              <div className="w-full max-w-xs text-[#363D28]/85 text-xs font-medium pt-3 border-t border-[#363D28]/10 flex items-center justify-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#4E5A38] shrink-0" aria-hidden="true" />
                <span>Disponible solo en Perú.</span>
              </div>
            </ScrollStaggerItem>
          </ScrollStaggerGroup>

          {/* Botón CTA inferior con Chispas */}
          <ScrollReveal delay={0.12} className="relative inline-block pt-6">
            <button
              type="button"
              onClick={handleCtaClick}
              className="bg-[#54662E] hover:bg-[#3D4C1F] text-[#FAF7F2] font-black text-sm sm:text-base md:text-lg uppercase tracking-wider px-10 py-4 sm:py-4.5 rounded-full inline-flex items-center gap-2.5 shadow-md hover:shadow-lg transition-all"
            >
              <span>QUIERO VIAJAR A LA RAÍZ</span>
              <span aria-hidden="true" className="font-sans text-xl">→</span>
            </button>
            {/* Chispas decorativas a la derecha del botón */}
            <div className="hidden sm:block absolute -top-4 -right-9 text-[#222918] font-mono text-lg sm:text-xl tracking-tighter opacity-80 select-none font-bold">
              ///
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECCIÓN 4: OPCIONES DE INVERSIÓN (Formato Interactivo Toggle)  */}
      {/* ------------------------------------------------------------- */}
      <section id="opciones-inversion" className="py-16 md:py-24 px-5 sm:px-8 max-w-6xl mx-auto scroll-mt-12">
        {/* Encabezado Principal fiel a Referencia */}
        <ScrollReveal distance={20} className="text-center max-w-2xl mx-auto space-y-4 mb-12 sm:mb-16">
          <div className="inline-block bg-[#EAE4D7] text-[#363D28] text-xs font-bold uppercase tracking-[0.18em] px-4 py-1.5 rounded-full shadow-2xs">
            Arma tu experiencia
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase text-[#222918] tracking-tight leading-tight">
            Solo paga por lo que necesitas
          </h2>
          <p className="text-sm sm:text-base text-[#363D28]/85 leading-relaxed font-normal">
            Empieza con el programa base individual y activa los módulos de acción y seguimiento según lo que buscas. Total flexibilidad, a tu ritmo.
          </p>

          {/* Selector de paquetes predeterminados rápidos */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <span className="text-xs font-bold uppercase text-[#363D28]/70 mr-1">
              Planes:
            </span>
            <button
              type="button"
              onClick={() => handleSelectPreset('base')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                !addonAccion && !addonContinuidad
                  ? 'bg-[#222918] text-[#FAF7F2] shadow-xs'
                  : 'bg-white/80 hover:bg-white text-[#363D28] border border-[#222918]/15'
              }`}
            >
              Viaje RAÍZ (US$1,200)
            </button>
            <button
              type="button"
              onClick={() => handleSelectPreset('accion')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                addonAccion && !addonContinuidad
                  ? 'bg-[#222918] text-[#FAF7F2] shadow-xs'
                  : 'bg-white/80 hover:bg-white text-[#363D28] border border-[#222918]/15'
              }`}
            >
              Viaje + Acción (US$1,350)
            </button>
            <button
              type="button"
              onClick={() => handleSelectPreset('continuidad')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                addonContinuidad
                  ? 'bg-[#222918] text-[#FAF7F2] shadow-xs'
                  : 'bg-white/80 hover:bg-white text-[#363D28] border border-[#222918]/15'
              }`}
            >
              Viaje Continuidad (US$1,600)
            </button>
          </div>
        </ScrollReveal>

        {/* Layout en 2 Columnas fiel a image_3a0f40b8.png adaptado a los 3 servicios */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Columna Izquierda: Los 3 Servicios con Switch Interactivo */}
          <ScrollReveal distance={22} className="lg:col-span-7 space-y-4">
            <div className="mb-4">
              <h3 className="text-xl sm:text-2xl font-bold text-[#222918] tracking-tight">
                Servicios del programa
              </h3>
              <p className="text-xs sm:text-sm text-[#363D28]/70 mt-1">
                El plan base de 12 sesiones está activo por defecto. Marca las opciones de acción o seguimiento para actualizar tu inversión.
              </p>
            </div>

            <div className="space-y-3.5">
              {/* Servicio 1: Plan Base (Marcado por defecto, siempre activo) */}
              <div className="p-4 sm:p-5 rounded-2xl border bg-white border-[#222918] shadow-xs flex items-center justify-between gap-4 select-none">
                <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1">
                  <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 bg-[#222918] text-[#FAF7F2]">
                    <CheckCircle2 className="w-5 h-5 text-[#D3E07C]" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-[#222918] text-sm sm:text-base leading-snug">
                        Viaje RAÍZ (12 sesiones individuales)
                      </h4>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#D3E07C] text-[#222918]">
                        Marcado por defecto
                      </span>
                    </div>
                    <p className="text-xs text-[#363D28]/75 leading-relaxed font-normal">
                      12 sesiones individuales para comprender tu historia y elegir qué quieres construir.
                    </p>
                    <div className="text-xs font-bold text-[#54662E] pt-0.5">
                      US$1,200 · Base del programa
                    </div>
                  </div>
                </div>

                {/* Switch activo bloqueado (representa que viene por defecto) */}
                <div className="shrink-0 pl-2">
                  <div
                    aria-label="Plan base activo por defecto"
                    className="relative inline-flex h-7 w-12 shrink-0 cursor-default rounded-full p-0.5 bg-[#222918]"
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block h-6 w-6 transform rounded-full bg-white shadow-md translate-x-5 transition duration-200"
                    />
                  </div>
                </div>
              </div>

              {/* Servicio 2: Una sesión estratégica para plan de acción 10-10-10-1 */}
              <div
                onClick={toggleAccion}
                className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 select-none ${
                  addonAccion
                    ? 'bg-white border-[#222918] shadow-sm ring-1 ring-[#222918]/20'
                    : 'bg-white/60 hover:bg-white border-[#222918]/10 hover:border-[#222918]/25'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      addonAccion
                        ? 'bg-[#222918] text-[#FAF7F2]'
                        : 'bg-[#ECE6DA] text-[#363D28]'
                    }`}
                  >
                    <Target className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-[#222918] text-sm sm:text-base leading-snug">
                        Una sesión estratégica para plan de acción
                      </h4>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EAE4D7] text-[#363D28]">
                        Experiencia ampliada
                      </span>
                    </div>
                    <p className="text-xs text-[#363D28]/75 leading-relaxed font-normal">
                      Una sesión estratégica para convertir tus descubrimientos en un plan de acción 10-10-10-1.
                    </p>
                    <div className="text-xs font-bold text-[#54662E] pt-0.5">
                      +US$150 · Cambia a US$1,350
                    </div>
                  </div>
                </div>

                {/* Switch Toggle */}
                <div className="shrink-0 pl-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={addonAccion}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAccion();
                    }}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#54662E] focus:ring-offset-2 ${
                      addonAccion ? 'bg-[#222918]' : 'bg-[#D6CFC2]'
                    }`}
                    aria-label="Activar sesión estratégica"
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        addonAccion ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Servicio 3: Dos sesiones de seguimiento */}
              <div
                onClick={toggleContinuidad}
                className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 select-none ${
                  addonContinuidad
                    ? 'bg-white border-[#222918] shadow-sm ring-1 ring-[#222918]/20'
                    : 'bg-white/60 hover:bg-white border-[#222918]/10 hover:border-[#222918]/25'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      addonContinuidad
                        ? 'bg-[#222918] text-[#FAF7F2]'
                        : 'bg-[#ECE6DA] text-[#363D28]'
                    }`}
                  >
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-[#222918] text-sm sm:text-base leading-snug">
                        Dos sesiones de seguimiento (6 y 12 meses)
                      </h4>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EAE4D7] text-[#363D28]">
                        Continuidad
                      </span>
                    </div>
                    <p className="text-xs text-[#363D28]/75 leading-relaxed font-normal">
                      Todo lo anterior + dos sesiones de seguimiento: una a los 6 meses y otra a los 12 meses.
                    </p>
                    <div className="text-xs font-bold text-[#54662E] pt-0.5">
                      Cambia a US$1,600
                    </div>
                  </div>
                </div>

                {/* Switch Toggle */}
                <div className="shrink-0 pl-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={addonContinuidad}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleContinuidad();
                    }}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#54662E] focus:ring-offset-2 ${
                      addonContinuidad ? 'bg-[#222918]' : 'bg-[#D6CFC2]'
                    }`}
                    aria-label="Activar dos sesiones de seguimiento"
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        addonContinuidad ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Columna Derecha: Tarjeta de Resumen en Tiempo Real (sticky sin transform en ancestro) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <ScrollReveal delay={0.1} distance={22}>
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#222918]/15 shadow-md space-y-6">
              {/* Encabezado del Resumen */}
              <div className="space-y-1.5 border-b border-[#222918]/10 pb-4">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-[#222918]">
                    Tu plan seleccionado
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#D3E07C] text-[#222918]">
                    {currentPlan.badge}
                  </span>
                </div>
                <h4 className="text-base font-extrabold text-[#222918]">
                  {currentPlan.name}
                </h4>
                <p className="text-xs sm:text-sm text-[#363D28]/75 leading-relaxed">
                  {currentPlan.description}
                </p>
              </div>

              {/* Precio Dinámico Grande */}
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#222918]">US$</span>
                  <span className="text-5xl sm:text-6xl font-black text-[#222918] tracking-tight transition-all duration-300">
                    {currentPlan.price.toLocaleString()}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#363D28]/75 mt-1.5">
                  <span>{currentPlan.breakdown}</span>
                </div>
              </div>

              {/* Botón de Acción Principal a WhatsApp con el plan configurado */}
              <div>
                <a
                  href={whatsAppCheckoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#111111] hover:bg-[#363D28] text-white font-bold text-xs sm:text-sm uppercase tracking-wider py-4 px-6 rounded-full inline-flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition-all text-center group"
                >
                  <span>{currentPlan.ctaText}</span>
                  <span className="text-base group-hover:translate-x-0.5 transition-transform" aria-hidden="true">↗</span>
                </a>
                <p className="text-[11px] text-[#363D28]/60 text-center mt-2">
                  Conversa directamente con Anatolia para coordinar inicio y agenda.
                </p>
              </div>

              {/* Sección Siempre Incluido con Checkmarks Circulares */}
              <div className="border-t border-[#222918]/10 pt-5 space-y-3.5">
                <h5 className="text-xs font-bold uppercase tracking-wider text-[#222918]">
                  Siempre incluido en tu programa:
                </h5>
                <ul className="space-y-2.5">
                  {BASE_INCLUSIONS.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#363D28]/90">
                      <span className="w-4 h-4 rounded-full bg-[#222918] flex items-center justify-center text-white shrink-0 mt-0.5">
                        <svg className="w-2.5 h-2.5 stroke-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECCIÓN 5: FORMULARIO DE CONSULTA & FAQ */}
      {/* ------------------------------------------------------------- */}
      <section id="contacto-viaje" className="py-16 md:py-24 px-5 sm:px-8 max-w-5xl mx-auto space-y-16">
        {/* Formulario de Consulta Directa */}
        <ScrollReveal distance={24}>
        <div className="bg-[#222918] text-[#FAF7F2] rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            {/* Texto de invitación */}
            <div className="md:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D8E488]">
                CONVERSA CON ANATOLIA ZAPATA
              </span>
              <h3 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-tight">
                ¿Sientes que es tu momento para viajar a la raíz?
              </h3>
              <p className="text-sm sm:text-base text-[#FAF7F2]/80 leading-relaxed font-light">
                Completa tus datos para agendar una breve llamada de valoración directa y revisar la disponibilidad de cupos para tu acompañamiento individual.
              </p>
            </div>

            {/* Formulario FormSubmit */}
            <div className="md:col-span-7 bg-[#FAF5EE] text-[#222918] p-6 sm:p-8 rounded-2xl">
              {formSubmitted ? (
                <div className="text-center py-8 space-y-3">
                  <div className="w-12 h-12 bg-[#D8E488] rounded-full flex items-center justify-center mx-auto text-[#222918]">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-xl font-bold uppercase">¡Mensaje enviado con éxito!</h4>
                  <p className="text-sm text-[#363D28]/80 max-w-sm mx-auto">
                    Anatolia responderá personalmente a tu correo a la brevedad posible para coordinar nuestra primera conversación.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
                  {/* Honeypot antispam oculto */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="viaje-honey">No completar</label>
                    <input
                      id="viaje-honey"
                      type="text"
                      name="website"
                      value={honey}
                      onChange={(e) => setHoney(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-[#222918] text-xs font-sans space-y-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">No pudimos completar el envío</p>
                          <p className="text-[#363D28]/85 mt-0.5 leading-relaxed">{formError}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 pl-6.5">
                        <a
                          href={buildWhatsAppFallbackUrl('Hola Anatolia, te escribo sobre Viaje RAÍZ para consultar por el acompañamiento.')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-[#363D28] text-[#FAF7F2] hover:bg-[#222719] transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Escribir por WhatsApp</span>
                        </a>
                        <a
                          href={buildMailtoFallbackUrl(
                            FORMSUBMIT_CONFIG.subjects.viaje,
                            'Hola Anatolia,\n\nTe escribo desde la página de Viaje RAÍZ para consultar sobre el programa.\n'
                          )}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider border border-[#363D28]/30 text-[#363D28] hover:bg-[#363D28]/10 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Abrir en mi correo</span>
                        </a>
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="viaje-name" className="block text-xs font-bold uppercase tracking-wider text-[#363D28] mb-1">
                      Tu Nombre *
                    </label>
                    <input
                      type="text"
                      id="viaje-name"
                      name="name"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
                      }}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? 'viaje-name-error' : undefined}
                      placeholder="Ej. María Elena"
                      className={`w-full px-4 py-3 rounded-xl bg-white border focus:outline-none focus:ring-2 text-sm ${
                        fieldErrors.name
                          ? 'border-red-500/80 focus:ring-red-400'
                          : 'border-[#363D28]/20 focus:ring-[#5A6836]'
                      }`}
                    />
                    {fieldErrors.name && (
                      <p id="viaje-name-error" role="alert" className="mt-1 text-xs text-red-700">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="viaje-email" className="block text-xs font-bold uppercase tracking-wider text-[#363D28] mb-1">
                      Correo Electrónico *
                    </label>
                    <input
                      type="email"
                      id="viaje-email"
                      name="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                      }}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'viaje-email-error' : undefined}
                      placeholder="tu@correo.com"
                      className={`w-full px-4 py-3 rounded-xl bg-white border focus:outline-none focus:ring-2 text-sm ${
                        fieldErrors.email
                          ? 'border-red-500/80 focus:ring-red-400'
                          : 'border-[#363D28]/20 focus:ring-[#5A6836]'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p id="viaje-email-error" role="alert" className="mt-1 text-xs text-red-700">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="viaje-notes" className="block text-xs font-bold uppercase tracking-wider text-[#363D28]">
                        ¿Qué te motiva a realizar este proceso hoy? *
                      </label>
                      <span className="text-[11px] text-[#363D28]/60">
                        {notes.length} / 2000
                      </span>
                    </div>
                    <textarea
                      id="viaje-notes"
                      name="message"
                      rows={3}
                      required
                      maxLength={2000}
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        if (fieldErrors.notes) setFieldErrors((p) => ({ ...p, notes: '' }));
                      }}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(fieldErrors.notes)}
                      aria-describedby={fieldErrors.notes ? 'viaje-notes-error' : undefined}
                      placeholder="Cuéntame brevemente sobre tu momento actual..."
                      className={`w-full px-4 py-3 rounded-xl bg-white border focus:outline-none focus:ring-2 text-sm resize-none ${
                        fieldErrors.notes
                          ? 'border-red-500/80 focus:ring-red-400'
                          : 'border-[#363D28]/20 focus:ring-[#5A6836]'
                      }`}
                    />
                    {fieldErrors.notes && (
                      <p id="viaje-notes-error" role="alert" className="mt-1 text-xs text-red-700">
                        {fieldErrors.notes}
                      </p>
                    )}
                  </div>

                  <ConsentCheckboxes
                    idPrefix="viaje"
                    privacyChecked={privacyConsent}
                    onPrivacyChange={(checked) => {
                      setPrivacyConsent(checked);
                      if (fieldErrors.privacyConsent) {
                        setFieldErrors((p) => ({ ...p, privacyConsent: '' }));
                      }
                    }}
                    privacyError={fieldErrors.privacyConsent}
                    marketingChecked={marketingConsent}
                    onMarketingChange={setMarketingConsent}
                    disabled={isSubmitting}
                    onNavigate={onNavigate}
                  />

                  {resolveFormTransport('viaje') !== 'legacy' && (
                    <TurnstileWidget
                      form="viaje"
                      token={turnstileToken}
                      onTokenChange={(nextToken) => {
                        setTurnstileToken(nextToken);
                        if (fieldErrors.turnstile) {
                          setFieldErrors((p) => ({ ...p, turnstile: '' }));
                        }
                      }}
                      resetSignal={turnstileResetSignal}
                      disabled={isSubmitting}
                      error={fieldErrors.turnstile}
                    />
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#5A6836] hover:bg-[#222719] text-[#FAF7F2] font-bold uppercase tracking-wider py-4 rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-xs disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span>Enviando consulta...</span>
                    ) : (
                      <>
                        <Mail className="w-4 h-4" />
                        <span>Enviar consulta sobre Viaje RAÍZ</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
        </ScrollReveal>

        {/* FAQs */}
        <div className="space-y-8 pt-6">
          <ScrollReveal distance={18} className="text-center space-y-2">
            <h3 className="text-2xl sm:text-3xl font-black uppercase text-[#222918]">
              Preguntas Frecuentes
            </h3>
            <p className="text-sm text-[#363D28]/80">
              Respuestas claras para tomar la decisión con tranquilidad.
            </p>
          </ScrollReveal>

          <ScrollStaggerGroup staggerDelay={0.08} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {VIAJE_FAQS.map((faq, idx) => (
              <ScrollStaggerItem
                key={idx}
                className="bg-[#FAF5EE] p-6 rounded-2xl border border-[#363D28]/12 space-y-2"
              >
                <div className="flex items-start gap-2.5">
                  <HelpCircle className="w-5 h-5 text-[#5A6836] shrink-0 mt-0.5" />
                  <h4 className="font-bold text-[#222918] text-base">
                    {faq.question}
                  </h4>
                </div>
                <p className="text-sm text-[#363D28]/85 leading-relaxed font-normal pl-7">
                  {faq.answer}
                </p>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGroup>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* MODAL DE VIDEO PRESENTACIÓN DE VIAJE RAÍZ (9:16 · 2:27) */}
      {/* ------------------------------------------------------------- */}
      {isVideoModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="viaje-video-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseVideoModal();
          }}
        >
          <div className="relative w-full max-w-md sm:max-w-lg max-h-[94dvh] flex flex-col bg-[#FAF5EE] rounded-3xl overflow-hidden shadow-2xl border border-[#363D28]/20">
            {/* Header del Modal (siempre visible y al alcance) */}
            <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4 px-5 sm:px-6 border-b border-[#363D28]/10 bg-[#F6F0E8] shrink-0">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <h2
                  id="viaje-video-modal-title"
                  className="text-sm sm:text-base font-black text-[#222918] tracking-tight leading-snug"
                >
                  Conoce el Viaje RAÍZ por dentro
                </h2>
                <span className="bg-[#FFD6E8] text-[#222918] text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tabular-nums shrink-0">
                  2:27
                </span>
              </div>
              <button
                ref={videoCloseButtonRef}
                type="button"
                onClick={handleCloseVideoModal}
                className="w-9 h-9 rounded-full bg-[#363D28]/10 hover:bg-[#363D28]/20 flex items-center justify-center text-[#222918] transition-all shrink-0 focus:outline-none focus:ring-2 focus:ring-[#5A6836]"
                aria-label="Cerrar video"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenido del Video Vertical 9:16 centrado y adaptado a la altura disponible */}
            <div className="p-4 sm:p-6 text-center space-y-4 overflow-y-auto flex-1">
              <div className="flex justify-center">
                <div className="relative rounded-2xl overflow-hidden bg-[#222918] aspect-[9/16] w-full max-w-[min(100%,340px,33.75dvh)] sm:max-w-[min(100%,380px,36dvh)] shadow-inner">
                  <iframe
                    className="w-full h-full border-0"
                    src={`https://www.youtube.com/embed/${VIAJE_VIDEO_ID}`}
                    title="Conoce el Viaje RAÍZ por dentro - Video vertical con Anatolia Zapata"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              </div>

              <div className="text-center space-y-3.5 max-w-md mx-auto">
                <p className="text-xs sm:text-sm text-[#363D28]/90 font-normal leading-relaxed">
                  En este video de 2 minutos y 27 segundos, Anatolia comparte cómo nació el programa Viaje RAÍZ y por qué está diseñado para mujeres que deciden empezar a elegir conscientemente su camino.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
                  <button
                    type="button"
                    onClick={() => {
                      handleCloseVideoModal();
                      handleCtaClick();
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#5A6836] text-[#FAF7F2] font-bold text-xs uppercase tracking-wider hover:bg-[#222719] transition-all"
                  >
                    <span>Conversar sobre Viaje RAÍZ</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <a
                    href={`https://youtube.com/shorts/${VIAJE_VIDEO_ID}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#363D28]/75 hover:text-[#222918] underline underline-offset-4 transition-colors"
                  >
                    <span>Ver en YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
