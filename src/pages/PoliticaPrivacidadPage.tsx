import type React from 'react';
import { PageId } from '../data/content';
import { LEGAL_DATES, LEGAL_ENTITY } from '../config/legal';
import { openPrivacyPreferencesModal } from '../lib/consent';
import { Mail, SlidersHorizontal } from 'lucide-react';
import LegalPageLayout, { LegalTocItem } from '../components/LegalPageLayout';

interface PoliticaPrivacidadPageProps {
  onNavigate: (page: PageId) => void;
}

const TOC_ITEMS: LegalTocItem[] = [
  { id: 'responsable', number: '01.', title: 'Responsable del tratamiento' },
  { id: 'datos-recopilados', number: '02.', title: 'Datos personales recopilados' },
  { id: 'finalidades', number: '03.', title: 'Finalidades y base legal' },
  { id: 'proveedores', number: '04.', title: 'Proveedores tecnológicos y transferencias' },
  { id: 'conservacion', number: '05.', title: 'Conservación de la información' },
  { id: 'derechos-arco', number: '06.', title: 'Derechos ARCO y revocación' },
  { id: 'comunicaciones', number: '07.', title: 'Comunicaciones comerciales' },
  { id: 'cookies', number: '08.', title: 'Cookies, almacenamiento local y medición' },
  { id: 'seguridad', number: '09.', title: 'Medidas de seguridad' },
  { id: 'contacto-actualizacion', number: '10.', title: 'Contacto y actualización' },
];

export default function PoliticaPrivacidadPage({ onNavigate }: PoliticaPrivacidadPageProps) {
  const handleInternalNavigation = (
    page: PageId,
    e: React.MouseEvent<HTMLAnchorElement>
  ) => {
    e.preventDefault();
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <LegalPageLayout
      currentPage="politica-de-privacidad"
      eyebrow="TRANSPARENCIA Y PROTECCIÓN DE DATOS"
      title="Política de Privacidad y Protección de Datos Personales"
      subtitle="Información sobre el tratamiento de datos personales aplicable al sitio web y formularios de RAÍZ · Anatolia Zapata, elaborada en referencia a la Ley N.º 29733 (Ley de Protección de Datos Personales de Perú), su Reglamento aprobado mediante D.S. N.º 016-2024-JUS y la Ley N.º 29571."
      lastUpdatedLabel={LEGAL_DATES.privacyLastUpdated}
      tocItems={TOC_ITEMS}
      onNavigate={onNavigate}
    >
      {/* 01 */}
      <section id="responsable" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          01. Responsable del tratamiento
        </h2>
        <p>
          El responsable del tratamiento de los datos personales recopilados a través de{' '}
          {LEGAL_ENTITY.websiteUrl} es{' '}
          <strong className="font-semibold text-[#222719]">{LEGAL_ENTITY.legalName}</strong>, titular de
          la marca comercial <strong className="font-semibold text-[#222719]">{LEGAL_ENTITY.brandName}</strong>,
          identificada con RUC N.º{' '}
          <strong className="font-semibold text-[#222719]">{LEGAL_ENTITY.ruc}</strong> y domicilio fiscal
          en {LEGAL_ENTITY.fiscalAddress}
        </p>
        <p>
          Para consultas generales y de contacto público está habilitado el correo{' '}
          <a
            href={`mailto:${LEGAL_ENTITY.corporateEmail}`}
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.corporateEmail}
          </a>
          . El canal operativo existente para solicitudes de derechos ARCO, privacidad y reclamos continúa
          siendo{' '}
          <a
            href={`mailto:${LEGAL_ENTITY.privacyAndClaimsEmail}`}
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.privacyAndClaimsEmail}
          </a>
          .
        </p>
      </section>

      {/* 02 */}
      <section id="datos-recopilados" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          02. Datos personales recopilados según el formulario
        </h2>
        <p>
          En este sitio web y en su herramienta vinculada Mapa RAÍZ solicitamos únicamente los datos
          necesarios para cada interacción. No todos los formularios solicitan toda la información descrita a
          continuación; cada página pide solo los campos pertinentes a su finalidad:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="font-semibold text-[#222719]">Nombre y apellidos:</strong> para
            identificarte y responder de forma personalizada.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Correo electrónico:</strong> para atender tu
            consulta, enviar el informe digital del Mapa RAÍZ cuando lo completes o enviarte comunicaciones si
            las autorizas expresamente.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">
              Número de WhatsApp (con prefijo internacional):
            </strong>{' '}
            solicitado específicamente en el formulario de Sesión de claridad (
            <a
              href="/agenda/"
              onClick={(e) => handleInternalNavigation('agenda', e)}
              className="underline underline-offset-2 hover:text-[#5A6836]"
            >
              /agenda/
            </a>
            ) para coordinar contigo la verificación manual de pago y el acceso posterior a la agenda.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">
              Información laboral o de organización:
            </strong>{' '}
            nombre de empresa u organización y contexto de equipo cuando escribes desde el formulario de
            Organizaciones.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">
              Motivo de consulta, servicio de interés y mensaje libre:
            </strong>{' '}
            lo que deseas consultar respecto a acompañamiento individual, Viaje RAÍZ, cursos o propuestas
            corporativas.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Respuestas del Mapa RAÍZ:</strong> tus
            respuestas en la herramienta externa de autoexploración para generar y entregar tu informe
            personalizado.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">
              Respuestas de evaluación de Sesión de claridad y preferencias de acompañamiento:
            </strong>{' '}
            selecciones breves sobre tu momento actual, cuándo deseas empezar, qué quieres trabajar y el rango
            referencial de inversión que declaras de manera voluntaria respecto a un eventual proceso como
            Viaje RAÍZ, además de notas adicionales opcionales.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">
              Consentimientos y preferencias de comunicaciones:
            </strong>{' '}
            constancia de aceptación de esta Política, versión aceptada y elección independiente sobre
            comunicaciones comerciales y privacidad de cookies.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">
              Información técnica de seguridad y navegación:
            </strong>{' '}
            verificación antispam al enviar formularios, parámetros estándar de origen de campaña (sin datos
            personales) y datos agregados de navegación únicamente cuando habilitas herramientas opcionales de
            medición.
          </li>
        </ul>
        <p className="text-sm text-[#463F37]">
          No solicitamos datos sensibles de salud clínica, diagnósticos médicos ni datos financieros o bancarios
          a través de nuestros formularios públicos. Recomendamos no incluir información personal de terceras
          personas en los campos de texto libre.
        </p>
      </section>

      {/* 03 */}
      <section id="finalidades" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          03. Finalidades del tratamiento y base legal
        </h2>
        <p>Tratamos los datos personales de forma diferenciada para las siguientes finalidades:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="font-semibold text-[#222719]">
              Atención de consultas y solicitudes:
            </strong>{' '}
            recibir, leer y responder mensajes enviados desde Personas, Organizaciones, Viaje RAÍZ y Contacto.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">
              Elaboración y envío del informe del Mapa RAÍZ:
            </strong>{' '}
            procesar las respuestas registradas en la herramienta para generar el informe personalizado y
            remitirlo al correo electrónico ingresado.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">
              Coordinación de sesiones y servicios contratados:
            </strong>{' '}
            evaluar tu solicitud de Sesión de claridad, coordinar la verificación del pago por WhatsApp,
            compartir el enlace de horario una vez confirmado y gestionar la prestación de los servicios
            acordados, así como comunicaciones operativas necesarias sobre la sesión o el programa.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">
              Seguimiento comercial autorizado:
            </strong>{' '}
            enviar reflexiones, novedades, invitaciones y recursos de RAÍZ por correo electrónico únicamente
            cuando hayas otorgado tu consentimiento específico, libre y separado para ello.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Seguridad y prevención de abusos:</strong>{' '}
            proteger los formularios frente a envíos automatizados, spam y accesos no autorizados.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">
              Analítica y medición publicitaria opcional:
            </strong>{' '}
            únicamente si decides activar estas categorías desde el aviso o las preferencias de privacidad.
          </li>
        </ul>
        <p>
          La base legal principal del tratamiento es el consentimiento libre, previo, expreso e informado de la
          persona usuaria y, cuando corresponda a un servicio acordado, la ejecución de la relación de
          prestación del servicio y el cumplimiento de deberes legales aplicables en Perú.
        </p>
      </section>

      {/* 04 */}
      <section id="proveedores" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          04. Proveedores tecnológicos y transferencias
        </h2>
        <p>
          Para el funcionamiento del sitio, la recepción segura de formularios y la entrega de los servicios
          vinculados utilizamos únicamente los siguientes servicios tecnológicos:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="font-semibold text-[#222719]">
              Cloudflare (Workers, Turnstile, D1, DNS y seguridad perimetral):
            </strong>{' '}
            gestiona la protección web, la verificación antispam en formularios (Turnstile), la recepción y
            validación de las solicitudes enviadas desde el sitio mediante Worker dedicado y su registro
            técnico operativo en D1.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">GitHub Pages:</strong> servicio de alojamiento
            estático del sitio web oficial.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Brevo:</strong> plataforma de gestión operativa
            de contactos y envío de correos electrónicos. Recibe únicamente datos operativos mínimos (nombre,
            correo electrónico, origen de consulta, fecha de registro, versión aceptada de política y
            preferencia de comunicaciones), manteniendo tus notas libres, número de WhatsApp y respuestas
            privadas de la Sesión de claridad separados del perfil comercial y respetando solicitudes de baja.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Zite (Mapa RAÍZ):</strong> plataforma externa
            enlazada desde este sitio donde se aloja la herramienta interactiva Mapa RAÍZ y desde la cual se
            gestiona la entrega del informe digital personalizado al correo registrado.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Calendly:</strong> herramienta externa de
            agendamiento cuyo enlace se comparte manualmente a través de los canales oficiales únicamente tras
            confirmar el pago de una sesión.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">WhatsApp (Meta Platforms):</strong> servicio
            externo de mensajería directa que solo se abre si decides pulsar voluntariamente los enlaces de
            contacto o coordinación, sin enviar automáticamente en la URL los datos escritos en los
            formularios.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Cloudinary:</strong> red de entrega empleada
            para servir imágenes y logotipos oficiales del sitio.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">YouTube:</strong> plataforma de video
            incrustado en páginas informativas cuando la usuaria decide reproducir el contenido audiovisual.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">
              Metricool y Meta Pixel (solo con consentimiento previo):
            </strong>{' '}
            herramientas opcionales de estadística y medición publicitaria que permanecen desactivadas por
            defecto hasta tu autorización expresa.
          </li>
        </ul>
        <p>
          Dado que varios de estos proveedores tecnológicos operan con infraestructura en la nube distribuida
          internacionalmente, el uso del sitio y de sus servicios vinculados puede implicar flujo transfronterizo
          de datos hacia dichas plataformas únicamente para las finalidades descritas. No vendemos ni alquilamos
          datos personales a terceros.
        </p>
      </section>

      {/* 05 */}
      <section id="conservacion" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          05. Conservación de la información
        </h2>
        <p>
          Conservaremos tus datos personales durante el tiempo necesario para atender tu consulta, elaborar y
          entregar tu recurso o ejecutar el servicio contratado, mientras mantengas vigente tu consentimiento
          cuando corresponda para comunicaciones o hasta que solicites su cancelación o supresión, sin
          perjuicio de los plazos de conservación que resulten exigibles para atender obligaciones legales o
          eventuales responsabilidades derivadas de la relación.
        </p>
      </section>

      {/* 06 */}
      <section id="derechos-arco" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          06. Derechos ARCO y revocación del consentimiento
        </h2>
        <p>
          Conforme a la Ley N.º 29733 y su Reglamento, puedes ejercer en cualquier momento y de forma gratuita
          tus derechos de Acceso, Rectificación, Cancelación (Supresión) y Oposición, así como revocar el
          consentimiento otorgado para el tratamiento de tus datos personales:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/12">
            <strong className="block text-[#222719] font-semibold mb-1">Acceso</strong>
            Conocer qué datos personales tuyos se conservan y las condiciones de su tratamiento.
          </div>
          <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/12">
            <strong className="block text-[#222719] font-semibold mb-1">Rectificación</strong>
            Solicitar la actualización o corrección de datos inexactos o incompletos.
          </div>
          <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/12">
            <strong className="block text-[#222719] font-semibold mb-1">Cancelación (Supresión)</strong>
            Pedir la eliminación de tus datos cuando hayan dejado de ser necesarios o revoques tu
            consentimiento.
          </div>
          <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#363D28]/12">
            <strong className="block text-[#222719] font-semibold mb-1">Oposición y revocación</strong>
            Oponerte al tratamiento por motivos fundados o retirar tu autorización de comunicaciones.
          </div>
        </div>
        <p>
          Para ejercer estos derechos, envía una solicitud escrita con tu nombre completo y el detalle de tu
          pedido al canal de privacidad habilitado (
          <a
            href={`mailto:${LEGAL_ENTITY.privacyAndClaimsEmail}`}
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.privacyAndClaimsEmail}
          </a>
          ), o contáctanos a través de{' '}
          <a
            href={`mailto:${LEGAL_ENTITY.corporateEmail}`}
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.corporateEmail}
          </a>
          .
        </p>
        <div>
          <a
            href={`mailto:${LEGAL_ENTITY.privacyAndClaimsEmail}?subject=Solicitud%20Derechos%20ARCO%20-%20RA%C3%8DZ`}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-sans font-bold tracking-wider uppercase bg-[#363D28] text-[#F2EBDD] hover:bg-[#222719] transition-colors"
          >
            <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Enviar solicitud ARCO</span>
          </a>
        </div>
      </section>

      {/* 07 */}
      <section id="comunicaciones" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          07. Comunicaciones comerciales
        </h2>
        <p>
          El envío de reflexiones, noticias, recursos y novedades comerciales por correo electrónico es siempre
          opcional y se solicita mediante una casilla independiente y desmarcada por defecto.
        </p>
        <p>
          Nunca condicionaremos la atención de una consulta, la entrega del informe del Mapa RAÍZ ni la
          coordinación de una Sesión de claridad a la aceptación de comunicaciones comerciales. Puedes retirar
          tu autorización en cualquier momento mediante el enlace de baja incluido en nuestros correos o
          escribiéndonos a{' '}
          <a
            href={`mailto:${LEGAL_ENTITY.privacyAndClaimsEmail}`}
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.privacyAndClaimsEmail}
          </a>
          .
        </p>
      </section>

      {/* 08 */}
      <section id="cookies" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          08. Cookies, almacenamiento local y medición opcional
        </h2>
        <p>
          Distinguimos entre el almacenamiento técnico necesario para el funcionamiento del sitio y las
          categorías opcionales de analítica y publicidad. Las categorías opcionales permanecen desactivadas
          por defecto hasta que elijas activarlas.
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="font-semibold text-[#222719]">Almacenamiento técnico necesario:</strong>{' '}
            registra tu preferencia de cookies en el navegador (<code className="text-xs bg-[#FAF7F2] px-1.5 py-0.5 rounded border border-[#363D28]/12">localStorage</code>) y conserva parámetros
            estándar de origen de campaña (<code className="text-xs bg-[#FAF7F2] px-1.5 py-0.5 rounded border border-[#363D28]/12">utm_*</code>, sin datos personales) únicamente durante tu
            sesión de navegación (<code className="text-xs bg-[#FAF7F2] px-1.5 py-0.5 rounded border border-[#363D28]/12">sessionStorage</code>).
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Analítica (Metricool) — opcional:</strong>{' '}
            si la activas, permite medir visitas agregadas y comportamiento general de lectura en el sitio.
          </li>
          <li>
            <strong className="font-semibold text-[#222719]">Publicidad (Meta Pixel) — opcional:</strong>{' '}
            si la activas, registra vistas de página, el envío completado del formulario de Sesión de claridad
            y la apertura voluntaria del enlace de coordinación por WhatsApp, sin enviar tus respuestas ni
            datos personales escritos en los formularios.
          </li>
        </ul>
        <p>
          Puedes modificar o revocar tu elección en cualquier momento desde el siguiente botón o desde el
          enlace «Preferencias de privacidad» en el pie de página:
        </p>
        <div>
          <button
            type="button"
            onClick={openPrivacyPreferencesModal}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-sans font-bold tracking-wider uppercase border border-[#363D28]/35 text-[#222719] hover:bg-[#363D28] hover:text-[#F2EBDD] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Cambiar preferencias de privacidad</span>
          </button>
        </div>
      </section>

      {/* 09 */}
      <section id="seguridad" className="scroll-mt-28 pb-7 border-b border-[#363D28]/12 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          09. Medidas de seguridad
        </h2>
        <p>
          {LEGAL_ENTITY.legalName} adopta medidas técnicas, organizativas y de control de acceso razonables y
          proporcionadas para proteger los datos personales frente a pérdidas, alteraciones o accesos no
          autorizados, incluyendo cifrado en tránsito (HTTPS), validación de formularios en servidor,
          controles antispam y restricción de acceso a los buzones y registros operativos.
        </p>
      </section>

      {/* 10 */}
      <section id="contacto-actualizacion" className="scroll-mt-28 space-y-3">
        <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#222719]">
          10. Contacto y actualización de esta política
        </h2>
        <p>
          Podemos actualizar esta Política de Privacidad cuando cambien nuestros procesos internos, los
          proveedores tecnológicos empleados o las disposiciones normativas aplicables. Cualquier cambio será
          publicado en esta misma URL indicando la actualización vigente ({LEGAL_DATES.privacyLastUpdated}).
        </p>
        <p>
          Si tienes preguntas sobre esta política, escríbenos a{' '}
          <a
            href={`mailto:${LEGAL_ENTITY.corporateEmail}`}
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.corporateEmail}
          </a>{' '}
          o al canal de privacidad{' '}
          <a
            href={`mailto:${LEGAL_ENTITY.privacyAndClaimsEmail}`}
            className="font-medium text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            {LEGAL_ENTITY.privacyAndClaimsEmail}
          </a>
          . También puedes consultar nuestros{' '}
          <a
            href="/terminos-y-condiciones/"
            onClick={(e) => handleInternalNavigation('terminos-y-condiciones', e)}
            className="font-semibold text-[#222719] underline underline-offset-2 hover:text-[#5A6836]"
          >
            Términos y condiciones
          </a>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}
