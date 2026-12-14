import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Clock,
  User,
  Video,
  ArrowRight,
  ArrowUp,
  ExternalLink,
  CheckCircle2,
  Sprout,
} from 'lucide-react';
import { BRAND_ASSETS } from '../data/images';
import { buildCalendlyFallbackUrl } from '../config/calendly';
import { trackAgendaEvent } from '../lib/analytics';
import CalendlyEmbed from '../components/CalendlyEmbed';
import OrganicTrace from '../components/OrganicTrace';
import { ScrollReveal, ScrollBrushStroke, BOTANICAL_EASE } from '../components/ScrollMotion';

export default function AgendaPage() {
  const shouldReduceMotion = useReducedMotion();
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const fallbackUrl = useMemo(() => buildCalendlyFallbackUrl(), []);

  useEffect(() => {
    trackAgendaEvent('agenda_view');
  }, []);

  const scrollToCalendar = useCallback((ctaLocation: 'hero_mobile' | 'closing_cta') => {
    trackAgendaEvent('agenda_cta_click', { cta_location: ctaLocation });
    if (typeof document === 'undefined') return;
    const calendarEl = document.getElementById('calendario-reserva');
    if (calendarEl) {
      calendarEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleCalendarLoaded = useCallback(() => {
    trackAgendaEvent('agenda_calendar_loaded', { load_state: 'ready' });
  }, []);

  const handleDateSelected = useCallback(() => {
    trackAgendaEvent('agenda_date_selected');
  }, []);

  const handleBookingConfirmed = useCallback(() => {
    setBookingConfirmed(true);
    trackAgendaEvent('agenda_booking_confirmed');
  }, []);

  const handleExternalClick = useCallback((reason: 'error' | 'manual') => {
    trackAgendaEvent('agenda_external_click', { fallback_reason: reason });
  }, []);

  return (
    <div className="bg-[#F2EBDD] text-[#363D28] font-sans overflow-x-hidden">
      {/* ===================================================================== */}
      {/* SECCIÓN 02 & 03 — HERO EDITORIAL ASIMÉTRICO + CALENDARIO INTEGRADO    */}
      {/* ===================================================================== */}
      <section className="pt-24 sm:pt-28 lg:pt-28 pb-12 sm:pb-16 lg:pb-20">
        <div className="max-w-[1220px] mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
            {/* --------------------------------------------------------------- */}
            {/* COLUMNA IZQUIERDA (~40%): INVITACIÓN PERSONAL, DATOS Y RETRATO  */}
            {/* --------------------------------------------------------------- */}
            <div className="lg:col-span-5 flex flex-col space-y-5 sm:space-y-6 relative">
              {/* Eyebrow editorial */}
              <ScrollReveal immediate delay={0.04} distance={12}>
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-[1.5px] bg-[#A18347] shrink-0" aria-hidden="true" />
                  <p className="text-[11px] sm:text-xs font-sans font-semibold tracking-[0.2em] uppercase text-[#463F37]">
                    SESIÓN DE CLARIDAD · ANATOLIA ZAPATA
                  </p>
                </div>
              </ScrollReveal>

              {/* Titular Principal H1 (único H1 de la página) */}
              <ScrollReveal immediate delay={0.1} distance={16}>
                <h1 className="text-[1.95rem] sm:text-4xl lg:text-[2.5rem] xl:text-[2.85rem] font-sans font-bold text-[#222719] leading-[1.14] tracking-tight text-balance">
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

              {/* Presentación emocional */}
              <ScrollReveal immediate delay={0.16} distance={14} className="space-y-3.5 pt-1">
                <p className="text-[15px] sm:text-base font-sans text-[#363D28] font-normal leading-relaxed">
                  Entre todo lo que haces, lo que resuelves y las personas que cuidas, ¿cuándo fue la última vez que te diste un espacio para pensar en lo que tú quieres?
                </p>
                <p className="text-sm sm:text-[15px] font-sans text-[#463F37] font-normal leading-relaxed">
                  Te invito a conversar conmigo durante 30 minutos para mirar juntas dónde estás hoy, qué quieres construir y qué podría ayudarte a dar tu siguiente paso.
                </p>
              </ScrollReveal>

              {/* Firma y retrato compacto exclusivo para móvil (mantiene el calendario arriba) */}
              <ScrollReveal immediate delay={0.2} distance={12} className="lg:hidden">
                <div className="flex items-center gap-3.5 py-2 border-y border-[#363D28]/12">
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
              </ScrollReveal>

              {/* Información de la sesión (iconos lineales Lucide React) */}
              <ScrollReveal immediate delay={0.22} distance={12}>
                <ul
                  aria-label="Detalles de la sesión"
                  className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-3 py-3.5 border-y border-[#363D28]/12 lg:border-t lg:border-b"
                >
                  <li className="flex items-center gap-2.5 text-sm font-sans text-[#363D28]">
                    <span className="w-8 h-8 rounded-full bg-[#78866A]/12 text-[#5A6836] flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <span className="font-medium">30 minutos</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-sm font-sans text-[#363D28]">
                    <span className="w-8 h-8 rounded-full bg-[#78866A]/12 text-[#5A6836] flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <span className="font-medium">Sesión individual</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-sm font-sans text-[#363D28]">
                    <span className="w-8 h-8 rounded-full bg-[#78866A]/12 text-[#5A6836] flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <span className="font-medium">Modalidad virtual</span>
                  </li>
                </ul>
              </ScrollReveal>

              {/* Botón de acceso rápido al calendario en móvil (orden 5) */}
              <div className="lg:hidden pt-1">
                <button
                  type="button"
                  onClick={() => scrollToCalendar('hero_mobile')}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full text-xs sm:text-sm font-sans font-bold tracking-wider uppercase bg-[#363D28] hover:bg-[#222719] text-[#F2EBDD] transition-all duration-200 shadow-xs active:scale-[0.99] cursor-pointer"
                >
                  <span>AGENDAR MI SESIÓN DE CLARIDAD</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
                <div className="pt-3">
                  <OrganicTrace variant="connector" className="scale-90 opacity-85" />
                </div>
              </div>

              {/* Retrato auténtico de Anatolia + firma editorial + trazo raíz orgánico (Escritorio) */}
              <ScrollReveal immediate delay={0.28} distance={18} className="hidden lg:block pt-1">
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
                    <div className="col-span-7 p-5 space-y-2">
                      <p className="font-serif italic text-2xl text-[#222719] leading-tight">
                        Anatolia Zapata
                      </p>
                      <p className="text-xs font-sans uppercase tracking-[0.14em] text-[#78866A] font-semibold">
                        Creadora del Método RAÍZ
                      </p>
                      <p className="text-xs font-sans text-[#463F37]/85 leading-relaxed pt-1">
                        Un encuentro cercano, confidencial y sin presiones para observar tu momento actual.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Trazo botánico fino en forma de raíz que conecta visualmente con el calendario */}
                <div className="flex items-center justify-end pr-1 pt-5" aria-hidden="true">
                  <div className="flex items-center gap-3 w-full">
                    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#A18347]/35 to-[#78866A]/45" />
                    <svg
                      viewBox="0 0 132 28"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-32 h-7 text-[#78866A]/65 shrink-0"
                    >
                      {shouldReduceMotion ? (
                        <>
                          <path
                            d="M2 14 C28 14, 42 7, 68 14 C88 19, 102 14, 126 14"
                            stroke="currentColor"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                          />
                          <path
                            d="M52 11 C60 20, 70 23, 82 22"
                            stroke="#A18347"
                            strokeOpacity="0.65"
                            strokeWidth="1"
                            strokeLinecap="round"
                          />
                        </>
                      ) : (
                        <>
                          <motion.path
                            d="M2 14 C28 14, 42 7, 68 14 C88 19, 102 14, 126 14"
                            stroke="currentColor"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                            initial={{ pathLength: 0, opacity: 0.3 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 0.75, delay: 0.35, ease: BOTANICAL_EASE }}
                          />
                          <motion.path
                            d="M52 11 C60 20, 70 23, 82 22"
                            stroke="#A18347"
                            strokeOpacity="0.65"
                            strokeWidth="1"
                            strokeLinecap="round"
                            initial={{ pathLength: 0, opacity: 0.3 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 0.65, delay: 0.5, ease: BOTANICAL_EASE }}
                          />
                        </>
                      )}
                      <circle cx="127" cy="14" r="2.2" fill="#5A6836" />
                    </svg>
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* COLUMNA DERECHA (~60%): CALENDARIO INTEGRADO DE CALENDLY        */}
            {/* --------------------------------------------------------------- */}
            <div
              id="calendario-reserva"
              className="lg:col-span-7 scroll-mt-24 space-y-4"
            >
              {/* Encabezado del calendario */}
              <div className="space-y-1.5 px-1">
                <h2 className="text-2xl sm:text-[1.75rem] font-sans font-bold text-[#222719] tracking-tight">
                  Elige un momento para ti.
                </h2>
                <p className="text-sm sm:text-[15px] font-sans text-[#463F37]">
                  Selecciona el día y la hora que mejor se adapten a tu agenda.
                </p>
              </div>

              {/* Estado posterior a reserva confirmada (solo tras evento real calendly.event_scheduled) */}
              {bookingConfirmed && (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: BOTANICAL_EASE }}
                  role="status"
                  aria-live="polite"
                  className="rounded-2xl bg-[#FBF8F2] border border-[#5A6836]/30 p-6 sm:p-7 space-y-3"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-[#5A6836]/12 text-[#363D28] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-[#5A6836]" aria-hidden="true" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-serif italic text-2xl sm:text-[1.75rem] font-semibold text-[#222719] leading-tight">
                        ¡Ya tenemos un momento para conversar!
                      </h3>
                      <p className="text-sm sm:text-[15px] font-sans text-[#363D28]/90 leading-relaxed">
                        Gracias por reservar este espacio para ti. Revisa tu correo para encontrar los detalles de nuestra sesión.
                      </p>
                      <p className="text-sm font-sans text-[#463F37] leading-relaxed">
                        Si tienes tu Mapa RAÍZ, puedes traerlo a nuestra conversación.
                      </p>
                      <div className="pt-1 flex items-center gap-2 text-sm font-serif italic text-[#363D28]">
                        <Sprout className="w-4 h-4 text-[#78866A] shrink-0" aria-hidden="true" />
                        <span>Nos vemos pronto, Anatolia.</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Contenedor visual exterior refinado en marfil claro y borde oliva sutil */}
              <div className="rounded-2xl sm:rounded-3xl border border-[#363D28]/14 bg-[#FBF8F2] p-2 sm:p-4 md:p-5 shadow-[0_8px_28px_-14px_rgba(54,61,40,0.08)]">
                <CalendlyEmbed
                  onCalendarLoaded={handleCalendarLoaded}
                  onDateSelected={handleDateSelected}
                  onBookingConfirmed={handleBookingConfirmed}
                  onExternalClick={handleExternalClick}
                />

                {/* Aviso si JavaScript estuviera deshabilitado */}
                <noscript>
                  <div className="p-6 text-center space-y-3">
                    <p className="text-sm font-sans text-[#363D28]">
                      Para visualizar la agenda integrada necesitas JavaScript habilitado, o puedes reservar directamente desde Calendly:
                    </p>
                    <a
                      href={fallbackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider bg-[#363D28] text-[#F2EBDD]"
                    >
                      <span>Abrir calendario en una nueva pestaña ↗</span>
                    </a>
                  </div>
                </noscript>
              </div>

              {/* Respaldo permanente debajo del calendario (funciona incluso sin JS) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1 pt-1 text-xs sm:text-sm font-sans text-[#463F37]">
                <span>¿Tienes dificultades para visualizar la agenda?</span>
                <a
                  href={fallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleExternalClick('manual')}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#363D28] hover:text-[#222719] underline underline-offset-4 py-1 w-fit transition-colors"
                >
                  <span>Abrir calendario en una nueva pestaña</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#A18347] shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECCIÓN 04 — CONTINUIDAD CON MAPA RAÍZ                                */}
      {/* ===================================================================== */}
      <section className="py-10 sm:py-14">
        <div className="max-w-[1220px] mx-auto px-3.5 sm:px-6 lg:px-8">
          <ScrollReveal distance={18} duration={0.6}>
            <div className="rounded-2xl sm:rounded-3xl bg-[#78866A]/[0.09] border border-[#363D28]/12 p-6 sm:p-10 md:p-12">
              <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-start gap-5 sm:gap-7">
                {/* Detalle botánico inspirado en el isotipo oficial */}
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
      {/* SECCIÓN 05 — CIERRE EMOCIONAL COMPACTO                                */}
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
                onClick={() => scrollToCalendar('closing_cta')}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-7 py-3 rounded-full text-xs font-sans font-bold tracking-[0.14em] uppercase border border-[#F2EBDD]/35 text-[#FBF8F2] hover:bg-[#F2EBDD] hover:text-[#222719] transition-all duration-200 cursor-pointer"
              >
                <span>ELEGIR MI HORARIO</span>
                <ArrowUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
