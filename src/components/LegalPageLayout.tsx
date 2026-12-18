import type React from 'react';
import { ArrowLeft, Mail, MessageCircle, SlidersHorizontal } from 'lucide-react';
import { PageId } from '../data/content';
import { LEGAL_ENTITY } from '../config/legal';
import { openPrivacyPreferencesModal } from '../lib/consent';
import {
  getLegalReturnContext,
  setLegalReturnContext,
} from '../lib/agendaDraft';

export interface LegalTocItem {
  id: string;
  number: string;
  title: string;
}

interface LegalPageLayoutProps {
  currentPage: 'terminos-y-condiciones' | 'politica-de-privacidad' | 'libro-de-reclamaciones';
  eyebrow: string;
  title: string;
  subtitle: string;
  lastUpdatedLabel: string;
  legalNote?: string;
  tocItems: LegalTocItem[];
  onNavigate: (page: PageId) => void;
  children: React.ReactNode;
}

export default function LegalPageLayout({
  currentPage,
  eyebrow,
  title,
  subtitle,
  lastUpdatedLabel,
  legalNote,
  tocItems,
  onNavigate,
  children,
}: LegalPageLayoutProps) {
  const returnContext = getLegalReturnContext();
  const showReturnToAgenda = returnContext === 'agenda';

  const navigateTo = (page: PageId) => {
    setLegalReturnContext(null);
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnToAgenda = () => {
    setLegalReturnContext(null);
    onNavigate('agenda');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const relatedLinks: Array<{
    id: PageId;
    href: string;
    label: string;
    description: string;
  }> = [
    {
      id: 'terminos-y-condiciones',
      href: '/terminos-y-condiciones/',
      label: 'Términos y condiciones',
      description: 'Condiciones de uso, sesiones, reprogramaciones y programas.',
    },
    {
      id: 'politica-de-privacidad',
      href: '/politica-de-privacidad/',
      label: 'Política de privacidad',
      description: 'Tratamiento de datos personales, derechos ARCO y cookies.',
    },
    {
      id: 'libro-de-reclamaciones',
      href: '/libro-de-reclamaciones/',
      label: 'Libro de reclamaciones',
      description: 'Canal de atención para reclamos y quejas en Perú.',
    },
    {
      id: 'contacto',
      href: '/contacto/',
      label: 'Contacto directo',
      description: 'Consultas generales sobre acompañamientos y organizaciones.',
    },
  ];

  return (
    <div className="bg-[#F2EBDD] text-[#363D28] pt-28 pb-20 md:pt-36 md:pb-24">
      <div className="max-w-[820px] mx-auto px-5 sm:px-8">
        {/* Retorno contextual o inicio */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mb-8">
          {showReturnToAgenda && (
            <button
              type="button"
              onClick={handleReturnToAgenda}
              className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-[0.16em] text-[#222719] hover:text-[#5A6836] transition-colors cursor-pointer py-1"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Volver a Sesión de claridad</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.16em] text-[#463F37] hover:text-[#222719] transition-colors cursor-pointer py-1"
          >
            {!showReturnToAgenda && (
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>Volver al inicio</span>
          </button>
        </div>

        {/* Cabecera editorial */}
        <header className="border-b border-[#363D28]/15 pb-8 mb-8">
          <div className="flex items-center gap-2.5 mb-3">
            <span className="w-6 h-[1.5px] bg-[#A18347] shrink-0" aria-hidden="true" />
            <p className="text-xs font-sans tracking-[0.22em] uppercase text-[#7A5F2B] font-semibold">
              {eyebrow}
            </p>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-[2.85rem] font-serif font-medium text-[#222719] tracking-tight leading-[1.14] mb-4">
            {title}
          </h1>

          <p className="text-base font-sans text-[#363D28] font-normal leading-[1.68] mb-5">
            {subtitle}
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 pt-4 border-t border-[#363D28]/10 text-xs sm:text-[13px] font-sans text-[#463F37]">
            <div>
              <dt className="inline font-semibold text-[#222719]">Titular legal: </dt>
              <dd className="inline">
                {LEGAL_ENTITY.legalName} (RUC {LEGAL_ENTITY.ruc})
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#222719]">Actualización: </dt>
              <dd className="inline">{lastUpdatedLabel}</dd>
            </div>
          </dl>

          {legalNote && (
            <p className="mt-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/12 px-4 py-3 text-xs sm:text-[13px] font-sans text-[#463F37] leading-relaxed">
              {legalNote}
            </p>
          )}
        </header>

        {/* Índice navegable de secciones */}
        {tocItems.length > 0 && (
          <nav
            aria-label="Índice de secciones"
            className="mb-10 rounded-2xl bg-[#FAF7F2] border border-[#363D28]/12 p-5 sm:p-6"
          >
            <p className="text-xs font-sans font-semibold uppercase tracking-[0.18em] text-[#7A5F2B] mb-3.5">
              Índice de contenido
            </p>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm font-sans">
              {tocItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="inline-flex items-baseline gap-2 py-1 text-[#363D28] hover:text-[#222719] hover:underline underline-offset-4 transition-colors"
                  >
                    <span className="text-xs font-semibold text-[#7A5F2B] tabular-nums shrink-0">
                      {item.number}
                    </span>
                    <span className="leading-snug">{item.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Cuerpo editorial */}
        <div className="space-y-8 text-base font-sans text-[#363D28] leading-[1.72]">
          {children}
        </div>

        {/* Bloque final de contacto oficial */}
        <section
          aria-labelledby="legal-contact-block-title"
          className="mt-12 rounded-2xl bg-[#FAF7F2] border border-[#363D28]/14 p-6 sm:p-8 space-y-4"
        >
          <div className="space-y-1">
            <p className="text-xs font-sans font-semibold uppercase tracking-[0.18em] text-[#7A5F2B]">
              DATOS DEL TITULAR Y CONTACTO
            </p>
            <h2
              id="legal-contact-block-title"
              className="text-2xl font-serif font-medium text-[#222719]"
            >
              {LEGAL_ENTITY.brandName}
            </h2>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm font-sans text-[#363D28]">
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#463F37] font-semibold">
                Razón social y RUC
              </dt>
              <dd className="mt-0.5 text-[#222719]">
                {LEGAL_ENTITY.legalName} · RUC {LEGAL_ENTITY.ruc}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#463F37] font-semibold">
                Domicilio fiscal
              </dt>
              <dd className="mt-0.5 text-[#222719]">{LEGAL_ENTITY.fiscalAddress}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#463F37] font-semibold">
                Correo corporativo
              </dt>
              <dd className="mt-0.5">
                <a
                  href={`mailto:${LEGAL_ENTITY.corporateEmail}`}
                  className="inline-flex items-center gap-1.5 font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{LEGAL_ENTITY.corporateEmail}</span>
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#463F37] font-semibold">
                Canal de privacidad y reclamos
              </dt>
              <dd className="mt-0.5">
                <a
                  href={`mailto:${LEGAL_ENTITY.privacyAndClaimsEmail}`}
                  className="inline-flex items-center gap-1.5 font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{LEGAL_ENTITY.privacyAndClaimsEmail}</span>
                </a>
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wider text-[#463F37] font-semibold">
                WhatsApp oficial
              </dt>
              <dd className="mt-0.5">
                <a
                  href={LEGAL_ENTITY.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{LEGAL_ENTITY.whatsappDisplay}</span>
                </a>
              </dd>
            </div>
          </dl>
        </section>

        {/* Enlaces legales relacionados */}
        <nav
          aria-label="Documentos legales relacionados"
          className="mt-8 pt-8 border-t border-[#363D28]/15 space-y-4"
        >
          <p className="text-xs font-sans font-semibold uppercase tracking-[0.18em] text-[#463F37]">
            Documentación y preferencias relacionadas
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {relatedLinks
              .filter((item) => item.id !== currentPage)
              .map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.id);
                  }}
                  className="block rounded-xl bg-[#FAF7F2] border border-[#363D28]/12 p-4 hover:border-[#363D28]/35 transition-colors"
                >
                  <span className="block text-sm font-sans font-semibold text-[#222719]">
                    {item.label}
                  </span>
                  <span className="block text-xs font-sans text-[#463F37] mt-1 leading-snug">
                    {item.description}
                  </span>
                </a>
              ))}

            <button
              type="button"
              onClick={openPrivacyPreferencesModal}
              className="text-left rounded-xl bg-[#FAF7F2] border border-[#363D28]/12 p-4 hover:border-[#363D28]/35 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 text-sm font-sans font-semibold text-[#222719]">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#7A5F2B]" aria-hidden="true" />
                <span>Preferencias de privacidad</span>
              </span>
              <span className="block text-xs font-sans text-[#463F37] mt-1 leading-snug">
                Administra cookies opcionales de analítica y publicidad.
              </span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
