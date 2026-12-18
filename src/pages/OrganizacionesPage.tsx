import React, { useState } from 'react';
import { PageId } from '../data/content';
import { BRAND_ASSETS } from '../data/images';
import {
  submitInquiry,
  resolveFormTransport,
  ORGANIZACION_EXPERIENCIA_OPTIONS,
  buildMailtoFallbackUrl,
  buildWhatsAppFallbackUrl,
  FORMSUBMIT_CONFIG,
} from '../config/forms';
import { useFormRequestId } from '../lib/useFormRequestId';
import ConsentCheckboxes from '../components/ConsentCheckboxes';
import TurnstileWidget from '../components/TurnstileWidget';
import {
  Users,
  Sprout,
  Heart,
  Mic,
  Layers,
  Sliders,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Mail,
} from 'lucide-react';
import {
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
  ScrollParallax,
  ScrollLineDraw,
} from '../components/ScrollMotion';

interface OrganizacionesPageProps {
  onNavigate: (page: PageId) => void;
}

const CLIENT_LOGOS = [
  {
    name: 'COGA',
    logo: 'https://res.cloudinary.com/rus3f4tb/image/upload/v1793207342/coga.png',
  },
  {
    name: 'EUROPLAST',
    logo: 'https://res.cloudinary.com/rus3f4tb/image/upload/v1793207342/europlast.png',
  },
  {
    name: 'JAMFEC S.A.C.',
    logo: 'https://res.cloudinary.com/rus3f4tb/image/upload/v1793207342/jamfec-sac.png',
  },
  {
    name: 'GOLD FIELDS',
    logo: 'https://res.cloudinary.com/rus3f4tb/image/upload/v1793207343/gold-fields.png',
  },
  {
    name: 'CUMBRA',
    logo: 'https://res.cloudinary.com/rus3f4tb/image/upload/v1793207342/cumbra.png',
  },
  {
    name: 'RACLI',
    logo: 'https://res.cloudinary.com/rus3f4tb/image/upload/v1793207342/racli.png',
  },
  {
    name: 'Organización Aliada',
    logo: 'https://res.cloudinary.com/rus3f4tb/image/upload/v1793207342/channels4_profile.jpg',
  },
];

/* 3 sketch accent lines bursting out */
function SketchBurst() {
  return (
    <span className="inline-block relative ml-1.5 align-middle select-none">
      <svg
        className="w-5 h-5 text-[#52632C] -mt-3.5 inline-block"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <path d="M5 14L8 7" />
        <path d="M12 13L12 4" />
        <path d="M19 14L16 7" />
      </svg>
    </span>
  );
}

export default function OrganizacionesPage({ onNavigate }: OrganizacionesPageProps) {
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [selection, setSelection] = useState('');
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
      organization: organization.trim(),
      email: email.trim().toLowerCase(),
      selection,
      notes: notes.trim(),
      privacyConsent,
      marketingConsent,
    })
  );

  const scrollToForm = () => {
    const el = document.getElementById('formulario-organizaciones');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (honey.trim().length > 0) {
      setFormSubmitted(true);
      return;
    }

    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedOrg = organization.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      nextErrors.name = 'Por favor, ingresa tu nombre y apellido (entre 2 y 100 caracteres).';
    }
    if (trimmedOrg.length < 2 || trimmedOrg.length > 150) {
      nextErrors.organization = 'Por favor, ingresa el nombre de tu empresa u organización.';
    }
    if (!trimmedEmail || trimmedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      nextErrors.email = 'Por favor, ingresa un correo corporativo o de contacto válido.';
    }
    if (!selection) {
      nextErrors.selection = 'Selecciona el tipo de experiencia que están buscando.';
    }
    if (!privacyConsent) {
      nextErrors.privacyConsent = 'Debes aceptar la Política de Privacidad para enviar la solicitud.';
    }
    if (resolveFormTransport('organizacion') !== 'legacy' && !turnstileToken) {
      nextErrors.turnstile = 'Completa la verificación de seguridad antes de enviar la solicitud.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      if (firstKey !== 'turnstile') {
        const focusId =
          firstKey === 'privacyConsent'
            ? 'org-page-privacy-consent'
            : `org-page-${firstKey}`;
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
        variant: 'organizacion',
        requestId,
        name: trimmedName,
        organizacion: trimmedOrg,
        email: trimmedEmail.toLowerCase(),
        experiencia: selection,
        ...(notes.trim() ? { message: notes.trim() } : {}),
        privacyConsent: true,
        marketingConsent,
        turnstileToken,
        originPage: '/organizaciones/',
        website: '',
      },
      { requestId }
    );

    setIsSubmitting(false);
    if (result.ok) {
      setFormSubmitted(true);
      setName('');
      setOrganization('');
      setEmail('');
      setSelection('');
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
        `${result.message || 'No se pudo enviar automáticamente.'} Tus datos se mantienen en pantalla. También puedes contactarnos directamente:`
      );
    }
  };

  return (
    <div className="bg-[#FAF5EE] text-[#222918] font-sans min-h-screen pt-24 pb-16 md:pt-28 md:pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 md:space-y-20">

        {/* ============================================================= */}
        {/* 1. HERO SECTION: FOTO COMO BACKGROUND PREMIUM QUE CAPTURA    */}
        {/*    TODO EL HERO CON DEGRADADO EDITORIAL ELEGANTE              */}
        {/* ============================================================= */}
        <section className="relative rounded-[32px] overflow-hidden min-h-[520px] sm:min-h-[580px] md:min-h-[640px] flex items-center shadow-lg border border-[#222918]/15 bg-[#FAF7F2]">
          {/* Foto como background cubriendo el 100% del hero con profundidad scroll */}
          <ScrollParallax offset={20} scaleRange={[1.04, 1.1]} className="absolute inset-0">
            <div
              className="w-full h-full bg-cover bg-center md:bg-[center_top_18%]"
              style={{ backgroundImage: `url(${BRAND_ASSETS.heroOrganizacionesBackground})` }}
            />
          </ScrollParallax>

          {/* Degradado marfil premium superpuesto para máxima legibilidad del texto sin opacar la foto */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FAF5EE] via-[#FAF5EE]/90 via-55% to-[#FAF5EE]/20 md:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FAF5EE]/70 via-transparent to-transparent md:hidden" />

          {/* Contenido principal en el lado izquierdo con tipografía nítida */}
          <ScrollReveal immediate delay={0.05} distance={20} className="relative z-10 p-6 sm:p-10 md:p-14 lg:p-16 max-w-2xl text-left space-y-5">
            {/* Badge superior */}
            <span className="inline-block bg-[#EAE2D0] text-[#3D4726] text-[11px] font-bold tracking-wider uppercase px-3.5 py-1 rounded-full shadow-2xs">
              PARA ORGANIZACIONES
            </span>

            {/* Titular principal con trazos sketch */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#222918] tracking-tight leading-[1.12]">
              Equipos más conscientes, colaborativos y{' '}
              <span className="inline-block whitespace-nowrap">
                efectivos.
                <SketchBurst />
              </span>
            </h1>

            {/* Subtítulo */}
            <p className="text-base sm:text-lg text-[#363D28] font-normal leading-relaxed max-w-xl">
              Programas y experiencias que fortalecen el liderazgo, el bienestar y la cultura del equipo.
            </p>

            {/* Botón CTA */}
            <div className="pt-2">
              <button
                type="button"
                onClick={scrollToForm}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#52632C] hover:bg-[#435224] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
              >
                <span>CONVERSEMOS SOBRE TU ORGANIZACIÓN</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </ScrollReveal>
        </section>

        {/* ============================================================= */}
        {/* 2. TRES PILARES DE IMPACTO                                    */}
        {/* ============================================================= */}
        <section className="px-2">
          <ScrollStaggerGroup staggerDelay={0.1} className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 md:divide-x md:divide-[#222918]/12">
            {/* Pilar 1: Liderazgo consciente */}
            <ScrollStaggerItem className="flex flex-col items-center text-center px-4 space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#EAE2D0]/80 flex items-center justify-center text-[#52632C] mb-1">
                <Users className="w-6 h-6 stroke-[1.75]" />
              </div>
              <h3 className="font-extrabold text-base sm:text-lg text-[#222918] leading-snug">
                Liderazgo<br />consciente
              </h3>
              <p className="text-xs sm:text-sm text-[#4A533B] font-normal leading-relaxed max-w-xs">
                Líderes que inspiran, escuchan y movilizan.
              </p>
            </ScrollStaggerItem>

            {/* Pilar 2: Desarrollo de equipos */}
            <ScrollStaggerItem className="flex flex-col items-center text-center px-4 space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#EAE2D0]/80 flex items-center justify-center text-[#52632C] mb-1">
                <Sprout className="w-6 h-6 stroke-[1.75]" />
              </div>
              <h3 className="font-extrabold text-base sm:text-lg text-[#222918] leading-snug">
                Desarrollo<br />de equipos
              </h3>
              <p className="text-xs sm:text-sm text-[#4A533B] font-normal leading-relaxed max-w-xs">
                Equipos más conectados, con confianza y foco.
              </p>
            </ScrollStaggerItem>

            {/* Pilar 3: Bienestar y cultura de cuidado */}
            <ScrollStaggerItem className="flex flex-col items-center text-center px-4 space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#EAE2D0]/80 flex items-center justify-center text-[#52632C] mb-1">
                <Heart className="w-6 h-6 stroke-[1.75]" />
              </div>
              <h3 className="font-extrabold text-base sm:text-lg text-[#222918] leading-snug">
                Bienestar<br />y cultura de cuidado
              </h3>
              <p className="text-xs sm:text-sm text-[#4A533B] font-normal leading-relaxed max-w-xs">
                Entornos laborales más saludables, inclusivos y sostenibles.
              </p>
            </ScrollStaggerItem>
          </ScrollStaggerGroup>
        </section>

        {/* ============================================================= */}
        {/* 3. FORMATOS Y EXPERIENCIAS                                    */}
        {/* ============================================================= */}
        <section className="bg-[#FAF7F2] rounded-[28px] border border-[#222918]/10 p-8 sm:p-12 md:p-14 shadow-xs text-center space-y-10">
          <ScrollReveal distance={20} className="space-y-3 max-w-2xl mx-auto">
            <span className="inline-block bg-[#EAE2D0] text-[#3D4726] text-[11px] font-bold tracking-wider uppercase px-3.5 py-1 rounded-full">
              FORMATOS Y EXPERIENCIAS
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#222918] tracking-tight">
              ¿Cómo podemos trabajar juntos?
              <SketchBurst />
            </h2>
          </ScrollReveal>

          {/* 3 Tarjetas Blancas */}
          <ScrollStaggerGroup staggerDelay={0.1} className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {/* Tarjeta 1: Talleres prácticos */}
            <ScrollStaggerItem className="bg-white rounded-2xl p-7 border border-[#222918]/10 shadow-xs flex flex-col items-start space-y-3.5">
              <div className="w-12 h-12 rounded-full bg-[#EAE2D0]/70 flex items-center justify-center text-[#52632C]">
                <Users className="w-6 h-6 stroke-[1.75]" />
              </div>
              <h3 className="font-bold text-lg text-[#222918]">
                Talleres prácticos
              </h3>
              <p className="text-xs sm:text-sm text-[#4A533B] leading-relaxed">
                Dinámicas participativas para reflexionar, aplicar herramientas y generar acuerdos.
              </p>
            </ScrollStaggerItem>

            {/* Tarjeta 2: Conferencias */}
            <ScrollStaggerItem className="bg-white rounded-2xl p-7 border border-[#222918]/10 shadow-xs flex flex-col items-start space-y-3.5">
              <div className="w-12 h-12 rounded-full bg-[#EAE2D0]/70 flex items-center justify-center text-[#52632C]">
                <Mic className="w-6 h-6 stroke-[1.75]" />
              </div>
              <h3 className="font-bold text-lg text-[#222918]">
                Conferencias
              </h3>
              <p className="text-xs sm:text-sm text-[#4A533B] leading-relaxed">
                Ideas que abren conversaciones sobre liderazgo, bienestar y decisiones conscientes.
              </p>
            </ScrollStaggerItem>

            {/* Tarjeta 3: Programas de acompañamiento */}
            <ScrollStaggerItem className="bg-white rounded-2xl p-7 border border-[#222918]/10 shadow-xs flex flex-col items-start space-y-3.5">
              <div className="w-12 h-12 rounded-full bg-[#EAE2D0]/70 flex items-center justify-center text-[#52632C]">
                <Layers className="w-6 h-6 stroke-[1.75]" />
              </div>
              <h3 className="font-bold text-lg text-[#222918]">
                Programas de acompañamiento
              </h3>
              <p className="text-xs sm:text-sm text-[#4A533B] leading-relaxed">
                Procesos para fortalecer hábitos, comunicación y colaboración en los equipos.
              </p>
            </ScrollStaggerItem>
          </ScrollStaggerGroup>
        </section>

        {/* ============================================================= */}
        {/* 4. NUESTRA FORMA DE TRABAJAR                                  */}
        {/* ============================================================= */}
        <section className="text-center space-y-10">
          <ScrollReveal distance={20} className="space-y-3 max-w-2xl mx-auto">
            <span className="inline-block bg-[#EAE2D0] text-[#3D4726] text-[11px] font-bold tracking-wider uppercase px-3.5 py-1 rounded-full">
              NUESTRA FORMA DE TRABAJAR
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#222918] tracking-tight">
              Un proceso pensado para tu equipo
              <SketchBurst />
            </h2>
          </ScrollReveal>

          {/* 4 Pasos Horizontales */}
          <div className="relative">
            {/* Línea conectora horizontal que se dibuja al entrar en pantalla */}
            <ScrollLineDraw className="hidden lg:block absolute top-5 left-[12%] right-[12%] h-[1.5px] bg-[#222918]/15 -z-0" delay={0.15} duration={0.9} />

            <ScrollStaggerGroup staggerDelay={0.11} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4 relative z-10">
              {/* Paso 01 */}
              <ScrollStaggerItem className="flex flex-col items-center text-center space-y-2.5 px-3">
                <div className="w-10 h-10 rounded-full bg-[#D3E07C] text-[#222918] font-bold text-sm flex items-center justify-center shadow-xs">
                  01
                </div>
                <h3 className="font-bold text-base text-[#222918]">
                  Conversamos
                </h3>
                <p className="text-xs sm:text-sm text-[#4A533B] leading-snug max-w-[210px]">
                  Entendemos el contexto y los desafíos.
                </p>
              </ScrollStaggerItem>

              {/* Paso 02 */}
              <ScrollStaggerItem className="flex flex-col items-center text-center space-y-2.5 px-3">
                <div className="w-10 h-10 rounded-full bg-[#D3E07C] text-[#222918] font-bold text-sm flex items-center justify-center shadow-xs">
                  02
                </div>
                <h3 className="font-bold text-base text-[#222918]">
                  Diseñamos
                </h3>
                <p className="text-xs sm:text-sm text-[#4A533B] leading-snug max-w-[210px]">
                  Adaptamos la propuesta a tus objetivos.
                </p>
              </ScrollStaggerItem>

              {/* Paso 03 */}
              <ScrollStaggerItem className="flex flex-col items-center text-center space-y-2.5 px-3">
                <div className="w-10 h-10 rounded-full bg-[#D3E07C] text-[#222918] font-bold text-sm flex items-center justify-center shadow-xs">
                  03
                </div>
                <h3 className="font-bold text-base text-[#222918]">
                  Facilitamos
                </h3>
                <p className="text-xs sm:text-sm text-[#4A533B] leading-snug max-w-[210px]">
                  Creamos una experiencia participativa.
                </p>
              </ScrollStaggerItem>

              {/* Paso 04 */}
              <ScrollStaggerItem className="flex flex-col items-center text-center space-y-2.5 px-3">
                <div className="w-10 h-10 rounded-full bg-[#D3E07C] text-[#222918] font-bold text-sm flex items-center justify-center shadow-xs">
                  04
                </div>
                <h3 className="font-bold text-base text-[#222918]">
                  Damos seguimiento
                </h3>
                <p className="text-xs sm:text-sm text-[#4A533B] leading-snug max-w-[210px]">
                  Revisamos aprendizajes y próximos pasos, según el alcance.
                </p>
              </ScrollStaggerItem>
            </ScrollStaggerGroup>
          </div>
        </section>

        {/* ============================================================= */}
        {/* 5. FORMULARIO CORPORATIVO DE CONTACTO                         */}
        {/* ============================================================= */}
        <section id="formulario-organizaciones" className="pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-start">
            {/* Lado Izquierdo: Titular, bajada y 3 badges */}
            <ScrollReveal distance={20} className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#222918] leading-[1.18] tracking-tight">
                  Cada organización tiene una historia. Conversemos sobre la tuya.
                </h2>
                <p className="text-sm sm:text-base text-[#4A533B] font-normal leading-relaxed">
                  Cuéntanos qué necesita tu equipo y exploremos una propuesta a su medida.
                </p>
              </div>

              {/* 3 Trust Badges en fila */}
              <div className="grid grid-cols-3 gap-3 pt-6 border-t border-[#222918]/10 text-center">
                <div className="space-y-1.5 flex flex-col items-center">
                  <Sliders className="w-6 h-6 text-[#52632C] stroke-[1.75]" />
                  <span className="text-xs font-bold text-[#222918] leading-tight block">
                    Diseño a medida
                  </span>
                </div>

                <div className="space-y-1.5 flex flex-col items-center">
                  <ShieldCheck className="w-6 h-6 text-[#52632C] stroke-[1.75]" />
                  <span className="text-xs font-bold text-[#222918] leading-tight block">
                    Confidencialidad
                  </span>
                </div>

                <div className="space-y-1.5 flex flex-col items-center">
                  <Zap className="w-6 h-6 text-[#52632C] stroke-[1.75]" />
                  <span className="text-xs font-bold text-[#222918] leading-tight block">
                    Respuesta ágil
                  </span>
                </div>
              </div>
            </ScrollReveal>

            {/* Lado Derecho: Formulario en tarjeta blanca */}
            <ScrollReveal delay={0.1} distance={20} className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-[#222918]/10 shadow-xs">
              {formSubmitted ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-14 h-14 bg-[#52632C]/10 rounded-full flex items-center justify-center mx-auto text-[#52632C]">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold uppercase text-[#222918]">
                    ¡Propuesta solicitada con éxito!
                  </h3>
                  <p className="text-sm text-[#4A533B] max-w-md mx-auto">
                    Anatolia Zapata revisará tus requerimientos y te responderá en menos de 24 horas hábiles.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
                  {/* Honeypot antispam oculto */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="org-page-honey">No completar</label>
                    <input
                      id="org-page-honey"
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
                          href={buildWhatsAppFallbackUrl('Hola Anatolia, te escribo desde RAÍZ Organizaciones para solicitar información para mi equipo.')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-[#363D28] text-[#FAF7F2] hover:bg-[#222719] transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Escribir por WhatsApp</span>
                        </a>
                        <a
                          href={buildMailtoFallbackUrl(
                            FORMSUBMIT_CONFIG.subjects.organizacion,
                            'Hola Anatolia,\n\nTe escribo desde la página de Organizaciones de RAÍZ para consultar sobre una propuesta para nuestro equipo.\n'
                          )}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider border border-[#363D28]/30 text-[#363D28] hover:bg-[#363D28]/10 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Abrir en mi correo</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Fila 1: Nombre y Empresa */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="org-page-name" className="block text-xs font-medium text-[#222918] mb-1.5">
                        Nombre y apellido *
                      </label>
                      <input
                        id="org-page-name"
                        type="text"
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
                        aria-describedby={fieldErrors.name ? 'org-page-name-error' : undefined}
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white border focus:outline-none focus:ring-2 text-sm text-[#222918] ${
                          fieldErrors.name
                            ? 'border-red-500/80 focus:ring-red-400'
                            : 'border-[#222918]/20 focus:ring-[#52632C]'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p id="org-page-name-error" role="alert" className="mt-1 text-xs text-red-700">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="org-page-organization" className="block text-xs font-medium text-[#222918] mb-1.5">
                        Empresa u organización *
                      </label>
                      <input
                        id="org-page-organization"
                        type="text"
                        name="organizacion"
                        required
                        maxLength={150}
                        value={organization}
                        onChange={(e) => {
                          setOrganization(e.target.value);
                          if (fieldErrors.organization) setFieldErrors((p) => ({ ...p, organization: '' }));
                        }}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(fieldErrors.organization)}
                        aria-describedby={fieldErrors.organization ? 'org-page-org-error' : undefined}
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white border focus:outline-none focus:ring-2 text-sm text-[#222918] ${
                          fieldErrors.organization
                            ? 'border-red-500/80 focus:ring-red-400'
                            : 'border-[#222918]/20 focus:ring-[#52632C]'
                        }`}
                      />
                      {fieldErrors.organization && (
                        <p id="org-page-org-error" role="alert" className="mt-1 text-xs text-red-700">
                          {fieldErrors.organization}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Fila 2: Correo y Experiencia */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="org-page-email" className="block text-xs font-medium text-[#222918] mb-1.5">
                        Correo corporativo *
                      </label>
                      <input
                        id="org-page-email"
                        type="email"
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
                        aria-describedby={fieldErrors.email ? 'org-page-email-error' : undefined}
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white border focus:outline-none focus:ring-2 text-sm text-[#222918] ${
                          fieldErrors.email
                            ? 'border-red-500/80 focus:ring-red-400'
                            : 'border-[#222918]/20 focus:ring-[#52632C]'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p id="org-page-email-error" role="alert" className="mt-1 text-xs text-red-700">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="org-page-selection" className="block text-xs font-medium text-[#222918] mb-1.5">
                        ¿Qué experiencia buscan? *
                      </label>
                      <select
                        id="org-page-selection"
                        name="experiencia"
                        required
                        value={selection}
                        onChange={(e) => {
                          setSelection(e.target.value);
                          if (fieldErrors.selection) setFieldErrors((p) => ({ ...p, selection: '' }));
                        }}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(fieldErrors.selection)}
                        aria-describedby={fieldErrors.selection ? 'org-page-selection-error' : undefined}
                        className={`w-full px-3.5 py-2.5 rounded-lg bg-white border focus:outline-none focus:ring-2 text-sm text-[#222918] ${
                          fieldErrors.selection
                            ? 'border-red-500/80 focus:ring-red-400'
                            : 'border-[#222918]/20 focus:ring-[#52632C]'
                        }`}
                      >
                        <option value="" disabled>Selecciona una opción</option>
                        {ORGANIZACION_EXPERIENCIA_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt === 'Otro' ? 'Otro formato' : opt}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.selection && (
                        <p id="org-page-selection-error" role="alert" className="mt-1 text-xs text-red-700">
                          {fieldErrors.selection}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Fila 3: ¿Qué necesitan? */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="org-page-notes" className="block text-xs font-medium text-[#222918]">
                        ¿Qué necesitan? (opcional)
                      </label>
                      <span className="text-[11px] text-[#4A533B]">
                        {notes.length} / 2000
                      </span>
                    </div>
                    <textarea
                      id="org-page-notes"
                      name="message"
                      rows={3}
                      maxLength={2000}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      disabled={isSubmitting}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#222918]/20 focus:outline-none focus:ring-2 focus:ring-[#52632C] text-sm text-[#222918] resize-none"
                    />
                  </div>

                  <ConsentCheckboxes
                    idPrefix="org-page"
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

                  {resolveFormTransport('organizacion') !== 'legacy' && (
                    <TurnstileWidget
                      form="organizacion"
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

                  {/* Botón Submit */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#52632C] hover:bg-[#435224] text-white font-bold text-xs sm:text-sm uppercase tracking-wider py-3.5 px-6 rounded-full transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow-md active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span>Enviando propuesta...</span>
                    ) : (
                      <>
                        <span>SOLICITAR UNA PROPUESTA</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </ScrollReveal>
          </div>
        </section>

        {/* ============================================================= */}
        {/* 6. CLIENT LOGOS: CARRUSEL INFINITO SIN SUPERPOSICIONES       */}
        {/* ============================================================= */}
        <ScrollReveal distance={22}>
        <section className="bg-white rounded-3xl border border-[#222918]/10 p-6 sm:p-8 md:p-10 shadow-xs space-y-6 overflow-hidden">
          {/* Encabezado */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222918]/10 pb-4">
            <span className="text-base sm:text-lg md:text-xl font-extrabold text-[#222918] tracking-tight">
              Organizaciones que han confiado en mi trabajo
            </span>
            <span className="text-xs text-[#52632C] font-semibold uppercase tracking-wider bg-[#EAE2D0]/60 px-3 py-1 rounded-full w-fit">
              Talleres · Conferencias · Procesos de Acompañamiento
            </span>
          </div>

          {/* Carrusel infinito con espaciado amplio y sin sobreposiciones */}
          <div className="relative w-full overflow-hidden py-3">
            {/* Gradientes laterales de difuminado suave */}
            <div className="absolute left-0 top-0 bottom-0 w-12 sm:w-20 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-12 sm:w-20 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

            <div className="animate-marquee-infinite flex items-center gap-8 sm:gap-12 md:gap-16">
              {[...CLIENT_LOGOS, ...CLIENT_LOGOS].map((client, idx) => (
                <div
                  key={`${client.name}-${idx}`}
                  className="shrink-0 flex items-center justify-center min-w-[170px] sm:min-w-[200px] h-20 sm:h-24 px-5 py-2.5 rounded-2xl bg-[#FAF7F2]/80 hover:bg-[#FAF7F2] border border-[#222918]/5 transition-all group"
                  title={client.name}
                >
                  <img
                    src={client.logo}
                    alt={client.name}
                    className="max-h-14 sm:max-h-16 md:max-h-20 w-auto max-w-[150px] sm:max-w-[180px] object-contain transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
        </ScrollReveal>

      </div>
    </div>
  );
}
