import { Mail, MessageCircle, ExternalLink } from 'lucide-react';
import { PageId } from '../data/content';
import {
  LEGAL_DATES,
  LEGAL_ENTITY,
  LIBRO_RECLAMACIONES_CONFIG,
} from '../config/legal';
import LegalPageLayout, { LegalTocItem } from '../components/LegalPageLayout';

interface LibroReclamacionesPageProps {
  onNavigate: (page: PageId) => void;
}

const TOC_ITEMS: LegalTocItem[] = [
  { id: 'proveedor', number: '01.', title: 'Identificación del proveedor' },
  { id: 'definiciones', number: '02.', title: 'Diferencia entre Reclamo y Queja' },
  { id: 'estado-canal', number: '03.', title: 'Estado actual del canal virtual' },
  { id: 'como-presentar', number: '04.', title: 'Cómo presentar tu reclamo o queja' },
  { id: 'plazo-atencion', number: '05.', title: 'Plazo de atención y canales' },
];

export default function LibroReclamacionesPage({ onNavigate }: LibroReclamacionesPageProps) {
  return (
    <LegalPageLayout
      currentPage="libro-de-reclamaciones"
      eyebrow="ATENCIÓN AL CONSUMIDOR · LEY N.º 29571"
      title="Libro de Reclamaciones"
      subtitle="Información oficial y canal habilitado para la presentación de reclamos y quejas sobre los servicios de RAÍZ · Anatolia Zapata conforme a la normativa peruana de protección al consumidor."
      lastUpdatedLabel={LEGAL_DATES.libroLastUpdated}
      tocItems={TOC_ITEMS}
      onNavigate={onNavigate}
    >
      {/* 01 */}
      <section id="proveedor" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          01. Identificación del proveedor del servicio
        </h2>
        <div className="rounded-2xl bg-[#FAF7F2] border border-[#363D28]/12 p-5 sm:p-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-sans">
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#463F37] font-semibold">
                Razón social
              </dt>
              <dd className="mt-0.5 font-semibold text-[#222719]">{LEGAL_ENTITY.legalName}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#463F37] font-semibold">RUC</dt>
              <dd className="mt-0.5 font-semibold text-[#222719]">{LEGAL_ENTITY.ruc}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#463F37] font-semibold">
                Nombre comercial
              </dt>
              <dd className="mt-0.5 text-[#222719]">{LEGAL_ENTITY.brandName}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[#463F37] font-semibold">
                Correo corporativo
              </dt>
              <dd className="mt-0.5">
                <a
                  href={`mailto:${LEGAL_ENTITY.corporateEmail}`}
                  className="text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
                >
                  {LEGAL_ENTITY.corporateEmail}
                </a>
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wider text-[#463F37] font-semibold">
                Domicilio fiscal
              </dt>
              <dd className="mt-0.5 text-[#222719]">{LEGAL_ENTITY.fiscalAddress}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wider text-[#463F37] font-semibold">
                Correo para recepción de reclamos y quejas
              </dt>
              <dd className="mt-0.5">
                <a
                  href={`mailto:${LIBRO_RECLAMACIONES_CONFIG.intakeEmail}`}
                  className="font-semibold text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
                >
                  {LIBRO_RECLAMACIONES_CONFIG.intakeEmail}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 02 */}
      <section id="definiciones" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          02. Diferencia entre Reclamo y Queja
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 sm:p-6 rounded-2xl bg-[#FAF7F2] border border-[#363D28]/12 space-y-2">
            <p className="text-xs font-sans tracking-[0.18em] uppercase text-[#7A5F2B] font-semibold">
              SOBRE EL SERVICIO
            </p>
            <h3 className="text-xl font-serif font-medium text-[#222719]">Reclamo</h3>
            <p className="text-sm font-sans text-[#363D28] leading-relaxed">
              Disconformidad directamente relacionada con los servicios contratados o prestados por{' '}
              {LEGAL_ENTITY.legalName}.
            </p>
          </div>
          <div className="p-5 sm:p-6 rounded-2xl bg-[#FAF7F2] border border-[#363D28]/12 space-y-2">
            <p className="text-xs font-sans tracking-[0.18em] uppercase text-[#7A5F2B] font-semibold">
              SOBRE LA ATENCIÓN
            </p>
            <h3 className="text-xl font-serif font-medium text-[#222719]">Queja</h3>
            <p className="text-sm font-sans text-[#363D28] leading-relaxed">
              Disconformidad que no se refiere al servicio en sí, sino al malestar o descontento respecto a la
              atención recibida.
            </p>
          </div>
        </div>
      </section>

      {/* 03 */}
      <section id="estado-canal" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          03. Estado actual del Libro de Reclamaciones virtual
        </h2>
        {LIBRO_RECLAMACIONES_CONFIG.isAutomatedSystemImplemented &&
        LIBRO_RECLAMACIONES_CONFIG.officialVirtualFormUrl ? (
          <div className="rounded-2xl bg-[#FAF7F2] border border-[#363D28]/14 p-5 sm:p-6 space-y-4">
            <p>
              Nuestro Libro de Reclamaciones virtual cuenta con un formulario oficial en línea para el
              registro de tu reclamo o queja:
            </p>
            <a
              href={LIBRO_RECLAMACIONES_CONFIG.officialVirtualFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-sans font-bold uppercase tracking-wider bg-[#363D28] text-[#F2EBDD] hover:bg-[#222719] transition-colors"
            >
              <span>Abrir formulario oficial</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        ) : (
          <p>
            Este sitio web estático informa los datos oficiales del proveedor y mantiene operativo el canal de
            atención directa por correo electrónico mientras se implementa un sistema automatizado de Hoja de
            Reclamación virtual con numeración correlativa y emisión automática de constancia conforme al
            Reglamento del Libro de Reclamaciones aplicable en Perú.
          </p>
        )}
      </section>

      {/* 04 */}
      <section id="como-presentar" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          04. Cómo presentar un reclamo o queja
        </h2>
        <p>
          Puedes remitir tu comunicación directamente al correo{' '}
          <a
            href={`mailto:${LIBRO_RECLAMACIONES_CONFIG.intakeEmail}?subject=Reclamo%20%2F%20Queja%20-%20RA%C3%8DZ`}
            className="font-semibold text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LIBRO_RECLAMACIONES_CONFIG.intakeEmail}
          </a>{' '}
          indicando en el asunto <span className="font-medium text-[#222719]">«Reclamo / Queja - [Tu Nombre]»</span>{' '}
          e incluyendo la siguiente información para poder identificar y atender tu caso:
        </p>

        <ul className="list-disc pl-5 space-y-2 text-[15px] sm:text-base">
          <li>
            <strong className="font-semibold text-[#222719]">Identificación de la persona consumidora:</strong>{' '}
            nombres y apellidos completos, documento de identidad (DNI o CE), correo electrónico y dirección o
            teléfono de contacto.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Identificación del servicio o monto:</strong>{' '}
            indicación de si corresponde a Sesión de claridad, Viaje RAÍZ, taller o producto, junto con la fecha
            aproximada de atención o pago.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Detalle del hecho:</strong> descripción clara de
            lo sucedido, señalando si se trata de un reclamo o una queja.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Pedido concreto:</strong> solución o respuesta
            que solicitas.
          </li>
        </ul>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={`mailto:${LIBRO_RECLAMACIONES_CONFIG.intakeEmail}?subject=Reclamo%20%2F%20Queja%20-%20RA%C3%8DZ`}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs font-sans font-bold tracking-wider uppercase bg-[#363D28] text-[#F2EBDD] hover:bg-[#222719] transition-colors"
          >
            <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Escribir a {LIBRO_RECLAMACIONES_CONFIG.intakeEmail}</span>
          </a>

          <a
            href={LIBRO_RECLAMACIONES_CONFIG.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-xs font-sans font-bold tracking-wider uppercase border border-[#363D28]/35 text-[#222719] hover:bg-[#EAE2D2] transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>WhatsApp {LIBRO_RECLAMACIONES_CONFIG.whatsappDisplay}</span>
          </a>
        </div>
      </section>

      {/* 05 */}
      <section id="plazo-atencion" className="scroll-mt-28 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          05. Plazo de atención
        </h2>
        <p>
          De acuerdo con el Código de Protección y Defensa del Consumidor (Ley N.º 29571), el proveedor atenderá
          los reclamos y quejas dentro del plazo legal máximo de{' '}
          <strong className="font-semibold text-[#222719]">
            {LIBRO_RECLAMACIONES_CONFIG.responseDeadlineBusinessDays} días hábiles
          </strong>
          , remitiendo la respuesta al correo electrónico indicado por la persona consumidora.
        </p>
      </section>
    </LegalPageLayout>
  );
}
