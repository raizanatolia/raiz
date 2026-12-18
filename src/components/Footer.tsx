import type React from 'react';
import { PageId, CONTACT } from '../data/content';
import { BRAND_ASSETS } from '../data/images';
import { LEGAL_ENTITY } from '../config/legal';
import { openPrivacyPreferencesModal } from '../lib/consent';
import {
  ArrowUp,
  Instagram,
  Linkedin,
  Youtube,
} from 'lucide-react';
import { TikTokIcon } from './SocialIcons';
import { ScrollReveal } from './ScrollMotion';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  currentPage?: PageId;
}

export default function Footer({ onNavigate, currentPage = 'home' }: FooterProps) {
  const isHome = currentPage === 'home';
  const isAgenda = currentPage === 'agenda';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLink = (href: string, e: React.MouseEvent) => {
    e.preventDefault();
    const clean = href.replace(/^#?\/?|\/+$/g, '').trim();
    const resolvedPage: PageId = (clean || 'home') as PageId;
    onNavigate(resolvedPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFaqScroll = (e: React.MouseEvent) => {
    e.preventDefault();
    if (currentPage === 'home') {
      const el = document.getElementById('faqs') || document.querySelector('section[id*="faq"]');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    onNavigate('home');
    setTimeout(() => {
      document.getElementById('faqs')?.scrollIntoView({ behavior: 'smooth' }) ??
        window.scrollTo({ top: document.body.scrollHeight / 2, behavior: 'smooth' });
    }, 150);
  };

  if (isAgenda) {
    return (
      <footer className="bg-[#242A1A] text-[#F5EFEB] py-10 border-t border-[#F5EFEB]/10">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#F5EFEB]/12">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <a
                href="/"
                onClick={(e) => handleLink('/', e)}
                className="inline-block select-none group w-fit"
                aria-label="RAÍZ · Anatolia Zapata - Ir al inicio"
              >
                <img
                  src={BRAND_ASSETS.logoHorizontal}
                  alt="RAÍZ · Anatolia Zapata"
                  className="h-8 sm:h-9 w-auto object-contain brightness-0 invert opacity-95 group-hover:opacity-100 transition-opacity"
                />
              </a>
              <span className="hidden sm:inline text-[#F5EFEB]/25" aria-hidden="true">|</span>
              <p className="text-xs sm:text-sm font-sans text-[#F5EFEB]/75 font-light">
                Comprende tu raíz. Transforma tus decisiones.
              </p>
            </div>

            <nav
              aria-label="Enlaces legales y de contacto"
              className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-sans text-[#F5EFEB]/80"
            >
              <a
                href="/terminos-y-condiciones/"
                onClick={(e) => handleLink('/terminos-y-condiciones/', e)}
                className="hover:text-white underline-offset-4 hover:underline transition-colors py-1"
              >
                Términos y condiciones
              </a>
              <a
                href="/politica-de-privacidad/"
                onClick={(e) => handleLink('/politica-de-privacidad/', e)}
                className="hover:text-white underline-offset-4 hover:underline transition-colors py-1"
              >
                Política de privacidad
              </a>
              <a
                href="/libro-de-reclamaciones/"
                onClick={(e) => handleLink('/libro-de-reclamaciones/', e)}
                className="hover:text-white underline-offset-4 hover:underline transition-colors py-1"
              >
                Libro de reclamaciones
              </a>
              <a
                href="/contacto/"
                onClick={(e) => handleLink('/contacto/', e)}
                className="hover:text-white underline-offset-4 hover:underline transition-colors py-1"
              >
                Contacto
              </a>
              <button
                type="button"
                onClick={openPrivacyPreferencesModal}
                className="hover:text-white underline-offset-4 hover:underline transition-colors py-1 cursor-pointer text-left"
              >
                Preferencias de privacidad
              </button>
            </nav>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans text-[#F5EFEB]/65">
            <p>
              © {new Date().getFullYear()} {LEGAL_ENTITY.brandName} · {LEGAL_ENTITY.legalName} · RUC{' '}
              {LEGAL_ENTITY.ruc}. Todos los derechos reservados.
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFEB] p-1 cursor-pointer"
              aria-label="Volver arriba"
            >
              <span>Volver arriba</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-[#242A1A] text-[#F5EFEB] pt-14 sm:pt-16 pb-10 border-t border-[#363D28] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pb-12 border-b border-[#F5EFEB]/12">
          
          {/* ======================================================== */}
          {/* LEFT COLUMN: BRANDING, LINKS & SOCIALS                   */}
          {/* ======================================================== */}
          <ScrollReveal distance={18} className="lg:col-span-5 flex flex-col justify-between h-full">
            <div>
              {/* Cloudinary Official Horizontal Logo */}
              <a
                href="/"
                onClick={(e) => handleLink('/', e)}
                className="inline-block mb-4 select-none group"
                aria-label="RAÍZ · Anatolia Zapata - Ir al inicio"
              >
                <img
                  src={BRAND_ASSETS.logoHorizontal}
                  alt="RAÍZ · Anatolia Zapata"
                  className="h-9 sm:h-11 w-auto object-contain brightness-0 invert opacity-95 group-hover:opacity-100 transition-opacity"
                />
              </a>

              {/* Tagline / Brand Claim */}
              <p className="text-sm sm:text-base font-sans text-[#F5EFEB]/85 font-light leading-relaxed mb-8 max-w-sm">
                Transforma la raíz de tus decisiones,<br />transforma tu realidad.
              </p>

              {/* Navigation Links in 2 Columns */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 mb-8 text-xs sm:text-sm font-sans">
                {/* Col 1 */}
                <div className="flex flex-col space-y-2.5">
                  <a
                    href="/contacto/"
                    onClick={(e) => handleLink('/contacto/', e)}
                    className="text-[#F5EFEB]/75 hover:text-white transition-colors"
                  >
                    Contacto
                  </a>
                  <a
                    href="/terminos-y-condiciones/"
                    onClick={(e) => handleLink('/terminos-y-condiciones/', e)}
                    className="text-[#F5EFEB]/75 hover:text-white transition-colors"
                  >
                    Términos y condiciones
                  </a>
                  <a
                    href="/politica-de-privacidad/"
                    onClick={(e) => handleLink('/politica-de-privacidad/', e)}
                    className="text-[#F5EFEB]/75 hover:text-white transition-colors"
                  >
                    Política de privacidad
                  </a>
                  <a
                    href="/libro-de-reclamaciones/"
                    onClick={(e) => handleLink('/libro-de-reclamaciones/', e)}
                    className="text-[#F5EFEB]/75 hover:text-white transition-colors"
                  >
                    Libro de reclamaciones
                  </a>
                </div>

                {/* Col 2 */}
                <div className="flex flex-col space-y-2.5">
                  <a
                    href="/personas/"
                    onClick={(e) => handleLink('/personas/', e)}
                    className="text-[#F5EFEB]/75 hover:text-white transition-colors"
                  >
                    Trabaja conmigo
                  </a>
                  <a
                    href="/agenda/"
                    onClick={(e) => handleLink('/agenda/', e)}
                    className="text-[#F5EFEB]/75 hover:text-white transition-colors"
                  >
                    Sesión de claridad
                  </a>
                  <a
                    href="/organizaciones/"
                    onClick={(e) => handleLink('/organizaciones/', e)}
                    className="text-[#F5EFEB]/75 hover:text-white transition-colors"
                  >
                    Colaboraciones comerciales
                  </a>
                  <a
                    href="/#faqs"
                    onClick={handleFaqScroll}
                    className="text-[#F5EFEB]/75 hover:text-white transition-colors"
                  >
                    FAQs
                  </a>
                  <button
                    type="button"
                    onClick={openPrivacyPreferencesModal}
                    className="text-[#F5EFEB]/75 hover:text-white transition-colors text-left cursor-pointer"
                  >
                    Preferencias de privacidad
                  </button>
                </div>
              </div>
            </div>

            {/* Social Icons Row (min 44x44px touch targets for WCAG) */}
            <div className="flex items-center gap-3 text-[#F5EFEB]/85 pt-2">
              <a
                href={CONTACT.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram de Anatolia Zapata"
                className="w-11 h-11 rounded-full bg-[#F5EFEB]/8 hover:bg-[#F5EFEB]/15 flex items-center justify-center transition-colors hover:text-white"
              >
                <Instagram className="w-4 h-4" />
              </a>

              <a
                href={CONTACT.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn de Anatolia Zapata"
                className="w-11 h-11 rounded-full bg-[#F5EFEB]/8 hover:bg-[#F5EFEB]/15 flex items-center justify-center transition-colors hover:text-white"
              >
                <Linkedin className="w-4 h-4" />
              </a>

              <a
                href={CONTACT.socials.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok de Anatolia Zapata"
                className="w-11 h-11 rounded-full bg-[#F5EFEB]/8 hover:bg-[#F5EFEB]/15 flex items-center justify-center transition-colors hover:text-white"
              >
                <TikTokIcon className="w-4 h-4" />
              </a>

              <a
                href={CONTACT.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Canal de YouTube de Anatolia Zapata"
                className="w-11 h-11 rounded-full bg-[#F5EFEB]/8 hover:bg-[#F5EFEB]/15 flex items-center justify-center transition-colors hover:text-white"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </ScrollReveal>

          {/* ======================================================== */}
          {/* RIGHT COLUMN: LEAD FORM (HOME) OR COMPACT CTA (SUBPAGES) */}
          {/* ======================================================== */}
          <ScrollReveal delay={0.1} distance={18} className="lg:col-span-7 lg:pl-10 lg:border-l lg:border-[#F5EFEB]/15 flex flex-col justify-center">
            
            {/* VARIANT 1: FULL LEAD FORM (AS IN TOP MOCKUP) */}
            {isHome ? (
              <div className="w-full">
                {/* Eyebrow Badge */}
                <div className="mb-3">
                  <span className="inline-block bg-[#E5EDAC] text-[#222918] font-sans font-bold text-[11px] sm:text-xs uppercase tracking-wider px-3.5 py-1 rounded-md shadow-xs">
                    EMPIEZA POR AQUÍ
                  </span>
                </div>

                {/* Headline with radiating sparks */}
                <div className="inline-flex items-center gap-3 mb-3">
                  <h3 className="font-sans font-black tracking-tight text-[#F5EFEB] text-2xl sm:text-3xl lg:text-4xl uppercase leading-none">
                    QUIERO MI MAPA RAÍZ
                  </h3>
                  {/* 3 Radiating accent sparks at top-right */}
                  <span className="text-[#D4DF86] pointer-events-none" aria-hidden="true">
                    <svg
                      className="w-6 h-6 sm:w-7 sm:h-7"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    >
                      <line x1="4" y1="18" x2="18" y2="15" />
                      <line x1="4" y1="12" x2="20" y2="12" />
                      <line x1="4" y1="6" x2="18" y2="9" />
                    </svg>
                  </span>
                </div>

                {/* Subtitle */}
                <p className="text-sm sm:text-base font-sans text-[#F5EFEB]/80 font-light leading-relaxed mb-6 max-w-xl">
                  Descubre desde dónde estás tomando tus decisiones y conoce tus principales recursos para seguir avanzando.
                </p>

                {/* Direct CTA to Mapa RAÍZ Zite platform + Info subpage link */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 pt-2">
                  <a
                    href={CONTACT.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-8 py-3.5 sm:py-4 rounded-full text-xs sm:text-sm font-sans font-bold tracking-wider uppercase bg-[#E5EDAC] hover:bg-[#D6E095] text-[#222918] transition-all duration-200 shadow-md hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5EDAC] cursor-pointer"
                  >
                    <span>QUIERO MI MAPA RAÍZ</span>
                    <span aria-hidden="true">→</span>
                  </a>

                  {/* Divider & Leaf Microcopy */}
                  <div className="flex items-center gap-3 text-xs font-sans text-[#F5EFEB]/75">
                    <span className="text-[#F5EFEB]/30 font-light hidden sm:inline select-none" aria-hidden="true">
                      |
                    </span>
                    <svg
                      className="w-6 h-6 text-[#A2BD54] shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 3.5 1 9.2A7 7 0 0 1 11 20z" />
                      <path d="m2 21 7-7" />
                    </svg>
                    <span className="max-w-[230px] leading-snug">
                      Herramienta gratuita de acceso inmediato.{' '}
                      <a
                        href="/mapa-raiz/"
                        onClick={(e) => handleLink('/mapa-raiz/', e)}
                        className="underline underline-offset-2 text-[#D4DF86] hover:text-white"
                      >
                        Conocer los 5 recursos
                      </a>
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* VARIANT 2: COMPACT CARD FOR SUBPAGES (AS IN BOTTOM MOCKUP) */
              <div className="w-full">
                <div className="mb-3">
                  <span className="inline-block bg-[#E5EDAC] text-[#222918] font-sans font-bold text-[11px] sm:text-xs uppercase tracking-wider px-3.5 py-1 rounded-md shadow-xs">
                    EMPIEZA POR AQUÍ
                  </span>
                </div>

                <h3 className="font-sans font-bold text-[#F5EFEB] text-xl sm:text-2xl lg:text-3xl mb-3 leading-snug">
                  ¿Desde dónde estás tomando tus decisiones?
                </h3>

                <p className="text-sm sm:text-base font-sans text-[#F5EFEB]/80 font-light leading-relaxed mb-6 max-w-xl">
                  Descubre tu punto de partida con el Mapa RAÍZ.
                </p>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('mapa-raiz');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center justify-center gap-2 px-8 py-3.5 sm:py-4 rounded-full text-xs sm:text-sm font-sans font-bold tracking-wider uppercase bg-[#E5EDAC] hover:bg-[#D6E095] text-[#222918] transition-all duration-200 shadow-md cursor-pointer"
                  >
                    <span>QUIERO MI MAPA RAÍZ</span>
                    <span aria-hidden="true">→</span>
                  </button>

                  <span className="text-xs text-[#F5EFEB]/75 font-sans">
                    Una herramienta gratuita para comenzar a comprenderte.
                  </span>
                </div>
              </div>
            )}

          </ScrollReveal>

        </div>

        {/* Bottom Copyright and Return to Top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans text-[#F5EFEB]/65">
          <p>
            © {new Date().getFullYear()} {LEGAL_ENTITY.brandName} · {LEGAL_ENTITY.legalName} · RUC{' '}
            {LEGAL_ENTITY.ruc}. Todos los derechos reservados.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFEB] p-1 cursor-pointer"
            aria-label="Volver al inicio de la página"
          >
            <span>Volver arriba</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </footer>
  );
}
