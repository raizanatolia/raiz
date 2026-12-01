import { useState, useEffect, useRef, useCallback } from 'react';
import { PageId } from '../data/content';
import { Play, X, Compass, Heart, Sun, BarChart3, Sprout, ChevronRight, ExternalLink } from 'lucide-react';
import {
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
  ScrollLineDraw,
} from '../components/ScrollMotion';

interface MetodoRaizPageProps {
  onNavigate: (page: PageId) => void;
}

export default function MetodoRaizPage({ onNavigate }: MetodoRaizPageProps) {
  const METODO_VIDEO_ID = '7dv1oYh9EEM';
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [thumbQuality, setThumbQuality] = useState<'maxresdefault' | 'hqdefault'>('maxresdefault');
  const triggerButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const thumbnailUrl = `https://i.ytimg.com/vi/${METODO_VIDEO_ID}/${thumbQuality}.jpg`;

  const fallbackToHq = useCallback(() => {
    setThumbQuality((prev) => (prev === 'maxresdefault' ? 'hqdefault' : prev));
  }, []);

  const handleCloseVideo = useCallback(() => {
    setIsVideoOpen(false);
    requestAnimationFrame(() => {
      triggerButtonRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!isVideoOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseVideo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVideoOpen, handleCloseVideo]);

  const handleNavigateMapa = () => {
    onNavigate('mapa-raiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#FAF5EE] text-[#222918] font-sans min-h-screen pt-28 md:pt-36 pb-0">
      {/* ------------------------------------------------------------- */}
      {/* HERO: TUS DECISIONES TAMBIÉN TIENEN RAÍZ. (Referencia Pestaña 2) */}
      {/* ------------------------------------------------------------- */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 text-center space-y-8 md:space-y-12">
        {/* Titular Principal con Chispas y Destacado Verde Lima */}
        <ScrollReveal immediate delay={0.04} distance={18} className="relative inline-block text-center max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-[#222918]">
            {/* Fila 1: Tus decisiones */}
            <span className="relative inline-flex items-center justify-center">
              <span>Tus decisiones</span>
              {/* Chispas decorativas arriba a la derecha */}
              <span
                aria-hidden="true"
                className="absolute -top-3 -right-8 sm:-right-10 text-[#222918] text-lg sm:text-2xl font-mono tracking-tighter select-none font-bold"
              >
                ///
              </span>
            </span>

            {/* Fila 2: también tienen RAÍZ. */}
            <span className="mt-1 sm:mt-2 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <span>también tienen</span>
              <span className="inline-block bg-[#D3E07C] px-4 sm:px-6 py-1 sm:py-2 rounded-2xl shadow-xs">
                RAÍZ.
              </span>
            </span>
          </h1>
        </ScrollReveal>

        {/* Card de Video Central 16:9 con Portada Real de YouTube */}
        <ScrollReveal immediate variant="scale" delay={0.14} duration={0.7} className="relative max-w-3xl mx-auto">
          <button
            ref={triggerButtonRef}
            type="button"
            onClick={() => setIsVideoOpen(true)}
            className="w-full aspect-video text-left block group relative rounded-3xl overflow-hidden shadow-md border border-[#363D28]/12 cursor-pointer bg-[#363D28] transition-transform hover:scale-[1.01] focus:outline-none focus:ring-2 focus:ring-[#5A6836] focus:ring-offset-4 focus:ring-offset-[#FAF5EE]"
            aria-label="Ver el video del Método RAÍZ, 4 minutos y 51 segundos"
          >
            {/* Miniatura real de YouTube (16:9) */}
            <img
              src={thumbnailUrl}
              alt="Portada del video Conoce el Método RAÍZ con Anatolia Zapata"
              onError={fallbackToHq}
              onLoad={(e) => {
                if (thumbQuality === 'maxresdefault' && e.currentTarget.naturalWidth <= 120) {
                  fallbackToHq();
                }
              }}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-95 group-hover:opacity-100 transition-opacity"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />

            {/* Botón Play + duración 4:51 en la esquina inferior derecha para no tapar a Anatolia ni el título */}
            <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 flex items-center gap-2 sm:gap-2.5 z-10">
              <span className="bg-[#222918]/85 text-[#FAF7F2] text-xs sm:text-sm font-bold px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full shadow-lg backdrop-blur-xs border border-white/15 tabular-nums">
                4:51
              </span>
              <div className="w-11 h-11 sm:w-14 sm:h-14 bg-[#5A6836]/95 group-hover:bg-[#5A6836] text-white rounded-full flex items-center justify-center shadow-xl border border-white/25 group-hover:scale-110 transition-transform">
                <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-white ml-0.5" />
              </div>
            </div>
          </button>

          {/* Texto explicativo debajo del video */}
          <div className="relative mt-4 sm:mt-6 text-center max-w-xl mx-auto px-4">
            <p className="text-sm sm:text-base md:text-lg text-[#363D28] font-medium leading-snug">
              Anatolia te cuenta cómo nació el Método RAÍZ y qué puedes observar en tu vida para tomar decisiones más conscientes.
            </p>
            {/* Chispas a la derecha del texto */}
            <div className="hidden sm:block absolute -right-6 bottom-0 text-[#222918] text-lg font-mono tracking-tighter opacity-80 select-none font-bold">
              ///
            </div>
          </div>
        </ScrollReveal>

        {/* Callout Pill Beige / Almendra */}
        <ScrollReveal delay={0.1} distance={20}>
          <div className="max-w-3xl mx-auto bg-[#F4EDE2] text-[#222918] font-bold text-base sm:text-lg md:text-xl p-5 sm:p-6 rounded-[2.5rem] shadow-xs leading-snug text-center border border-[#363D28]/10">
            ¿Te has sentido en piloto automático, haciendo de todo para todos, menos lo que realmente quieres?
          </div>
        </ScrollReveal>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECCIÓN: LOS 5 RECURSOS QUE EXPLORA EL MÉTODO RAÍZ */}
      {/* ------------------------------------------------------------- */}
      <section className="py-16 md:py-24 px-5 sm:px-8 max-w-6xl mx-auto mt-12 md:mt-20 border-t border-[#363D28]/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Lado Izquierdo: Titular */}
          <ScrollReveal distance={20} className="lg:col-span-4 text-left space-y-2">
            <div className="relative inline-block">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-[#222918] leading-tight">
                Los 5 recursos<br />
                que explora el<br />
                Método RAÍZ
              </h2>
              {/* Underline verde lima animado */}
              <ScrollLineDraw className="w-full h-2.5 bg-[#D3E07C] rounded-full mt-1" delay={0.2} />
            </div>
          </ScrollReveal>

          {/* Lado Derecho: 5 Columnas de Recursos con Iconos */}
          <ScrollStaggerGroup
            staggerDelay={0.08}
            className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 text-center"
          >
            {/* Recurso 1: Perspectiva */}
            <ScrollStaggerItem className="flex flex-col items-center space-y-2 bg-[#F6F0E8] p-4 rounded-2xl border border-[#363D28]/8">
              <div className="w-12 h-12 rounded-full bg-[#D3E07C] flex items-center justify-center text-[#222918] shadow-2xs">
                <Sprout className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-sm sm:text-base text-[#222918] pt-1">
                Perspectiva
              </h3>
              <p className="text-xs text-[#363D28]/85 font-normal leading-tight">
                Cómo interpretas lo que sucede.
              </p>
            </ScrollStaggerItem>

            {/* Recurso 2: Gestión emocional */}
            <ScrollStaggerItem className="flex flex-col items-center space-y-2 bg-[#F6F0E8] p-4 rounded-2xl border border-[#363D28]/8">
              <div className="w-12 h-12 rounded-full bg-[#D3E07C] flex items-center justify-center text-[#222918] shadow-2xs">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-sm sm:text-base text-[#222918] pt-1">
                Gestión emocional
              </h3>
              <p className="text-xs text-[#363D28]/85 font-normal leading-tight">
                Cómo reconoces y gestionas lo que sientes.
              </p>
            </ScrollStaggerItem>

            {/* Recurso 3: Dirección */}
            <ScrollStaggerItem className="flex flex-col items-center space-y-2 bg-[#F6F0E8] p-4 rounded-2xl border border-[#363D28]/8">
              <div className="w-12 h-12 rounded-full bg-[#D3E07C] flex items-center justify-center text-[#222918] shadow-2xs">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-sm sm:text-base text-[#222918] pt-1">
                Dirección
              </h3>
              <p className="text-xs text-[#363D28]/85 font-normal leading-tight">
                Qué valoras y hacia dónde quieres ir.
              </p>
            </ScrollStaggerItem>

            {/* Recurso 4: Energía vital */}
            <ScrollStaggerItem className="flex flex-col items-center space-y-2 bg-[#F6F0E8] p-4 rounded-2xl border border-[#363D28]/8">
              <div className="w-12 h-12 rounded-full bg-[#D3E07C] flex items-center justify-center text-[#222918] shadow-2xs">
                <Sun className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-sm sm:text-base text-[#222918] pt-1">
                Energía vital
              </h3>
              <p className="text-xs text-[#363D28]/85 font-normal leading-tight">
                Cómo cuidas tu energía y recuperación.
              </p>
            </ScrollStaggerItem>

            {/* Recurso 5: Acción consistente */}
            <ScrollStaggerItem className="flex flex-col items-center space-y-2 bg-[#F6F0E8] p-4 rounded-2xl border border-[#363D28]/8 col-span-2 sm:col-span-1">
              <div className="w-12 h-12 rounded-full bg-[#D3E07C] flex items-center justify-center text-[#222918] shadow-2xs">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-sm sm:text-base text-[#222918] pt-1">
                Acción consistente
              </h3>
              <p className="text-xs text-[#363D28]/85 font-normal leading-tight">
                Cómo llevas tus decisiones a la práctica.
              </p>
            </ScrollStaggerItem>
          </ScrollStaggerGroup>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* BANNER INFERIOR VERDE OLIVA: QUIERO MI MAPA RAÍZ (PEGADO AL FOOTER) */}
      {/* ------------------------------------------------------------- */}
      <section className="bg-[#5A6836] text-[#FAF7F2] py-8 sm:py-10 px-5 sm:px-8 mt-16 sm:mt-24 mb-0 w-full">
        <ScrollReveal distance={18} className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Lado Izquierdo: Icono Hoja + Mensaje */}
          <div className="flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0">
              <Sprout className="w-7 h-7 text-[#D3E07C]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                No tienes que tenerlo todo claro para empezar.
              </h3>
              <p className="text-xs sm:text-sm text-[#FAF7F2]/85 font-light">
                Empieza por comprenderte y decidir qué quieres construir.
              </p>
            </div>
          </div>

          {/* Lado Derecho: Botón Blanco con Chispas */}
          <div className="relative inline-block shrink-0">
            <button
              type="button"
              onClick={handleNavigateMapa}
              className="bg-white hover:bg-[#D3E07C] text-[#222918] font-black text-xs sm:text-sm uppercase tracking-wider px-8 py-4 rounded-full inline-flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
            >
              <span>QUIERO MI MAPA RAÍZ</span>
              <span aria-hidden="true" className="font-sans text-lg">→</span>
            </button>
            {/* Chispas a la derecha */}
            <div className="hidden sm:block absolute -top-3 -right-6 text-white text-base font-mono tracking-tighter opacity-80 select-none font-bold">
              ///
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* MODAL VIDEO EXPLICATIVO (4:51 · FORMATO 16:9) */}
      {/* ------------------------------------------------------------- */}
      {isVideoOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="metodo-video-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseVideo();
          }}
        >
          <div className="relative w-full max-w-3xl max-h-[92dvh] flex flex-col bg-[#FAF5EE] rounded-3xl overflow-hidden shadow-2xl border border-[#363D28]/20">
            {/* Header del Modal */}
            <div className="flex items-center justify-between gap-3 p-4 px-5 sm:px-6 border-b border-[#363D28]/10 bg-[#F6F0E8] shrink-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2
                  id="metodo-video-modal-title"
                  className="text-base sm:text-lg font-black text-[#222918] tracking-tight"
                >
                  Conoce el Método RAÍZ
                </h2>
                <span className="bg-[#D3E07C] text-[#222918] text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tabular-nums">
                  4:51
                </span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleCloseVideo}
                className="w-9 h-9 rounded-full bg-[#363D28]/10 hover:bg-[#363D28]/20 flex items-center justify-center text-[#222918] transition-all shrink-0 focus:outline-none focus:ring-2 focus:ring-[#5A6836]"
                aria-label="Cerrar video"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenido del Video */}
            <div className="p-4 sm:p-6 md:p-8 text-center space-y-5 overflow-y-auto">
              <div className="relative rounded-2xl overflow-hidden bg-[#222918] aspect-video w-full shadow-inner">
                <iframe
                  className="w-full h-full border-0"
                  src={`https://www.youtube.com/embed/${METODO_VIDEO_ID}`}
                  title="Conoce el Método RAÍZ - Video explicativo con Anatolia Zapata"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>

              <div className="text-center space-y-4 max-w-xl mx-auto">
                <p className="text-sm text-[#363D28]/90 font-normal leading-relaxed">
                  Anatolia te cuenta cómo nació el Método RAÍZ y qué puedes observar en tu vida para tomar decisiones más conscientes.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
                  <button
                    type="button"
                    onClick={() => {
                      handleCloseVideo();
                      handleNavigateMapa();
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#5A6836] text-[#FAF7F2] font-bold text-xs uppercase tracking-wider hover:bg-[#222719] transition-all"
                  >
                    <span>Realizar mi Mapa RAÍZ</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <a
                    href="https://youtu.be/7dv1oYh9EEM"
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
