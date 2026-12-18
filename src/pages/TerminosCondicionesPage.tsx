import type React from 'react';
import { PageId } from '../data/content';
import { CLARITY_SESSION_CONFIG } from '../config/claritySession';
import { LEGAL_DATES, LEGAL_ENTITY, LEGAL_REVIEW_STATUS } from '../config/legal';
import { setLegalReturnContext } from '../lib/agendaDraft';
import LegalPageLayout, { LegalTocItem } from '../components/LegalPageLayout';

interface TerminosCondicionesPageProps {
  onNavigate: (page: PageId) => void;
}

const TOC_ITEMS: LegalTocItem[] = [
  { id: 'proveedor', number: '01.', title: 'Identificación del proveedor' },
  { id: 'objeto', number: '02.', title: 'Objeto y alcance' },
  { id: 'naturaleza', number: '03.', title: 'Naturaleza de los servicios' },
  { id: 'mapa-raiz', number: '04.', title: 'Mapa RAÍZ' },
  { id: 'sesion-claridad', number: '05.', title: 'Sesión de claridad' },
  { id: 'pagos', number: '06.', title: 'Pagos' },
  { id: 'reprogramaciones', number: '07.', title: 'Reprogramaciones' },
  { id: 'cancelaciones', number: '08.', title: 'Cancelaciones y devoluciones' },
  { id: 'viaje-raiz', number: '09.', title: 'Viaje RAÍZ y otros programas' },
  { id: 'propiedad-intelectual', number: '10.', title: 'Propiedad intelectual' },
  { id: 'uso-adecuado', number: '11.', title: 'Uso adecuado del sitio' },
  { id: 'proteccion-datos', number: '12.', title: 'Protección de datos personales' },
  { id: 'consultas-reclamos', number: '13.', title: 'Atención de consultas y reclamaciones' },
  { id: 'legislacion', number: '14.', title: 'Legislación aplicable' },
  { id: 'actualizacion', number: '15.', title: 'Actualización de las condiciones y contacto' },
];

export default function TerminosCondicionesPage({
  onNavigate,
}: TerminosCondicionesPageProps) {
  const handleInternalNavigation = (
    page: PageId,
    e: React.MouseEvent<HTMLAnchorElement>
  ) => {
    e.preventDefault();
    setLegalReturnContext(null);
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <LegalPageLayout
      currentPage="terminos-y-condiciones"
      eyebrow="CONDICIONES DE USO Y CONTRATACIÓN"
      title="Términos y Condiciones de Uso"
      subtitle="Condiciones aplicables a la navegación de este sitio web, el acceso a sus recursos digitales y la coordinación de los servicios de acompañamiento de RAÍZ · Anatolia Zapata."
      lastUpdatedLabel={LEGAL_DATES.termsLastUpdated}
      legalNote={
        LEGAL_REVIEW_STATUS.isPendingFinalApproval
          ? LEGAL_REVIEW_STATUS.commercialTermsNote
          : undefined
      }
      tocItems={TOC_ITEMS}
      onNavigate={onNavigate}
    >
      {/* 01 */}
      <section id="proveedor" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          01. Identificación del proveedor
        </h2>
        <p>
          El presente sitio web ({LEGAL_ENTITY.websiteUrl}) opera bajo la marca comercial{' '}
          <strong className="font-semibold text-[#222719]">{LEGAL_ENTITY.brandName}</strong> y es de
          titularidad de <strong className="font-semibold text-[#222719]">{LEGAL_ENTITY.legalName}</strong>,
          persona jurídica constituida en la República del Perú, identificada con RUC N.º{' '}
          <strong className="font-semibold text-[#222719]">{LEGAL_ENTITY.ruc}</strong> y domicilio fiscal
          en {LEGAL_ENTITY.fiscalAddress}
        </p>
        <p>
          Los canales oficiales de contacto comercial y coordinación son el correo{' '}
          <a
            href={`mailto:${LEGAL_ENTITY.corporateEmail}`}
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.corporateEmail}
          </a>{' '}
          y el WhatsApp oficial{' '}
          <a
            href={LEGAL_ENTITY.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.whatsappDisplay}
          </a>
          .
        </p>
      </section>

      {/* 02 */}
      <section id="objeto" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          02. Objeto y alcance
        </h2>
        <p>
          Estos Términos y Condiciones regulan el acceso, la navegación y el uso del sitio web oficial de{' '}
          {LEGAL_ENTITY.brandName}, sus contenidos informativos, sus recursos digitales de autoexploración,
          sus formularios de consulta o evaluación previa y la coordinación de los servicios de acompañamiento
          personal y organizacional ofrecidos a través de la plataforma y de sus canales oficiales vinculados.
        </p>
        <p>
          Al navegar en este sitio o enviar una solicitud mediante cualquiera de sus formularios, la persona
          usuaria declara haber leído y aceptado las disposiciones aquí descritas.
        </p>
      </section>

      {/* 03 */}
      <section id="naturaleza" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          03. Naturaleza de los servicios
        </h2>
        <p>
          Los programas, sesiones, materiales escritos y recursos digitales de {LEGAL_ENTITY.brandName} tienen
          un enfoque de autoconocimiento, desarrollo personal y acompañamiento en la toma de decisiones
          conscientes, tanto en el ámbito individual como organizacional.
        </p>
        <p>
          En ningún caso los contenidos de este sitio, el Mapa RAÍZ, la Sesión de claridad, Viaje RAÍZ,
          la Bitácora RAÍZ ni las sesiones individuales o grupales constituyen atención médica, psicológica,
          psiquiátrica, psicoterapéutica ni diagnóstico clínico, ni sustituyen la consulta con profesionales de
          la salud o especialistas debidamente habilitados. Asimismo, al tratarse de procesos reflexivos y
          formativos, la participación no garantiza resultados específicos determinados, los cuales dependen de
          múltiples factores personales y del contexto propio de cada participante.
        </p>
      </section>

      {/* 04 */}
      <section id="mapa-raiz" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          04. Mapa RAÍZ
        </h2>
        <p>
          El Mapa RAÍZ es una herramienta digital gratuita de autoexploración reflexiva alojada en una
          plataforma externa vinculada desde este sitio web. A partir de las respuestas registradas por la
          persona usuaria, la herramienta elabora un informe digital personalizado que se remite al correo
          electrónico indicado al completarla.
        </p>
        <p>
          Este informe tiene carácter estrictamente orientativo y reflexivo. El envío de comunicaciones
          comerciales, novedades o seguimiento adicional por correo electrónico es completamente voluntario y
          se realiza únicamente cuando la persona otorga su consentimiento expreso e independiente.
        </p>
      </section>

      {/* 05 */}
      <section id="sesion-claridad" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          05. Sesión de claridad
        </h2>
        <p>
          La {CLARITY_SESSION_CONFIG.name} es un encuentro individual en modalidad{' '}
          {CLARITY_SESSION_CONFIG.modality.toLowerCase()} de{' '}
          <strong className="font-semibold text-[#222719]">
            {CLARITY_SESSION_CONFIG.durationLabel}
          </strong>{' '}
          con Anatolia Zapata, con una inversión de{' '}
          <strong className="font-semibold text-[#222719]">
            {CLARITY_SESSION_CONFIG.priceDisplay}
          </strong>
          . {CLARITY_SESSION_CONFIG.viajeRaizDiscountNote}
        </p>
        <p>
          Para solicitarla, la persona interesada debe completar previamente el formulario breve disponible en{' '}
          <a
            href="/agenda/"
            onClick={(e) => handleInternalNavigation('agenda', e)}
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            /agenda/
          </a>
          . Una vez enviado el formulario, la coordinación del pago se realiza directamente a través del
          WhatsApp oficial ({LEGAL_ENTITY.whatsappDisplay}). El envío del formulario o la apertura del chat de
          WhatsApp no implican por sí mismos cobro ni reserva confirmada: la reserva queda sujeta a la
          verificación manual del pago y a la disponibilidad de agenda, compartiéndose el enlace para elegir
          horario únicamente después de confirmado el abono.
        </p>
      </section>

      {/* 06 */}
      <section id="pagos" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          06. Pagos
        </h2>
        <p>
          La coordinación de pagos para los servicios de pago se realiza de manera directa con Anatolia Zapata
          a través de los canales oficiales habilitados ({LEGAL_ENTITY.whatsappDisplay} y{' '}
          {LEGAL_ENTITY.corporateEmail}).
        </p>
        <p>
          Este sitio web no integra pasarelas de cobro automático ni recopila números de tarjetas, claves ni
          credenciales bancarias en sus formularios públicos. Los medios de pago disponibles y las
          condiciones aplicables en cada caso se informan directamente durante la coordinación previa a la
          confirmación del servicio.
        </p>
      </section>

      {/* 07 */}
      <section id="reprogramaciones" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          07. Reprogramaciones
        </h2>
        <p>
          Las sesiones podrán reprogramarse solicitándolo a través del WhatsApp oficial con una anticipación
          mínima de cuatro (4) horas respecto de la hora programada, sujeto a disponibilidad de agenda.
        </p>
      </section>

      {/* 08 */}
      <section id="cancelaciones" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          08. Cancelaciones y devoluciones
        </h2>
        <p>
          Las cancelaciones realizadas por decisión de la persona participante no contemplan la devolución del
          importe abonado, sin perjuicio de los derechos que correspondan conforme a la legislación peruana
          aplicable.
        </p>
      </section>

      {/* 09 */}
      <section id="viaje-raiz" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          09. Viaje RAÍZ y otros programas
        </h2>
        <p>
          Las características detalladas, el alcance, la duración, la modalidad, la inversión y demás
          condiciones particulares de Viaje RAÍZ, cursos, talleres, Bitácora RAÍZ y propuestas a medida para
          organizaciones se comunican de forma transparente y previa a cualquier contratación a través de las
          páginas informativas correspondientes y de los canales oficiales de {LEGAL_ENTITY.brandName}.
        </p>
      </section>

      {/* 10 */}
      <section id="propiedad-intelectual" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          10. Propiedad intelectual
        </h2>
        <p>
          Todos los textos, metodologías, denominaciones (incluyendo RAÍZ, Método RAÍZ, Mapa RAÍZ, Viaje RAÍZ
          y Bitácora RAÍZ), diseños, ilustraciones, fotografías, videos, materiales descargables, estructura y
          código de este sitio web son de titularidad de {LEGAL_ENTITY.legalName} y/o Anatolia Zapata, o se
          utilizan con las autorizaciones correspondientes.
        </p>
        <p>
          Queda prohibida su reproducción, distribución, comunicación pública, transformación o uso comercial
          sin autorización previa y por escrito del titular, salvo los usos estrictamente personales o
          legalmente permitidos.
        </p>
      </section>

      {/* 11 */}
      <section id="uso-adecuado" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          11. Uso adecuado del sitio
        </h2>
        <p>
          La persona usuaria se compromete a utilizar el sitio web y sus formularios de manera lícita,
          veraz y respetuosa, absteniéndose de introducir datos falsos o de terceros sin autorización, remitir
          mensajes automatizados o maliciosos, intentar vulnerar la seguridad o disponibilidad del servicio o
          emplear los contenidos con fines ilícitos o contrarios a la buena fe.
        </p>
      </section>

      {/* 12 */}
      <section id="proteccion-datos" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          12. Protección de datos personales
        </h2>
        <p>
          El tratamiento de los datos personales recopilados a través de este sitio web se rige por lo
          dispuesto en nuestra{' '}
          <a
            href="/politica-de-privacidad/"
            onClick={(e) => handleInternalNavigation('politica-de-privacidad', e)}
            className="font-semibold text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            Política de Privacidad y Protección de Datos Personales
          </a>
          , elaborada conforme a la normativa peruana vigente.
        </p>
      </section>

      {/* 13 */}
      <section id="consultas-reclamos" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          13. Atención de consultas y reclamaciones
        </h2>
        <p>
          Para dudas generales sobre nuestros servicios puedes escribirnos a{' '}
          <a
            href={`mailto:${LEGAL_ENTITY.corporateEmail}`}
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.corporateEmail}
          </a>
          . Si deseas presentar una disconformidad formal respecto de un servicio adquirido o de la atención
          recibida, ponemos a tu disposición la información y el canal correspondiente en nuestro{' '}
          <a
            href="/libro-de-reclamaciones/"
            onClick={(e) => handleInternalNavigation('libro-de-reclamaciones', e)}
            className="font-semibold text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            Libro de Reclamaciones
          </a>
          .
        </p>
      </section>

      {/* 14 */}
      <section id="legislacion" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          14. Legislación aplicable
        </h2>
        <p>
          Estos Términos y Condiciones se interpretan y rigen por las leyes de la República del Perú,
          incluyendo el Código Civil y la Ley N.º 29571 (Código de Protección y Defensa del Consumidor), sin
          limitar ni restringir los derechos irrenunciables que correspondan a las personas consumidoras
          conforme a dicha normativa.
        </p>
      </section>

      {/* 15 */}
      <section id="actualizacion" className="scroll-mt-28 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          15. Actualización de las condiciones y contacto
        </h2>
        <p>
          {LEGAL_ENTITY.legalName} podrá actualizar estos Términos y Condiciones cuando resulte necesario para
          reflejar cambios operativos, normativos o en la descripción de los servicios. Las modificaciones
          entrarán en vigencia desde su publicación en esta página con indicación de su fecha de
          actualización ({LEGAL_DATES.termsLastUpdated}).
        </p>
        <p>
          Para cualquier consulta sobre estas condiciones, puedes comunicarte a{' '}
          <a
            href={`mailto:${LEGAL_ENTITY.corporateEmail}`}
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.corporateEmail}
          </a>{' '}
          o al WhatsApp oficial{' '}
          <a
            href={LEGAL_ENTITY.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.whatsappDisplay}
          </a>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}
