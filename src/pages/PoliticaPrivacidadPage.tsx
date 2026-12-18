import { PageId } from '../data/content';
import { openPrivacyPreferencesModal } from '../lib/consent';
import { ShieldCheck, Mail, ArrowLeft, AlertCircle, SlidersHorizontal } from 'lucide-react';

interface PoliticaPrivacidadPageProps {
  onNavigate: (page: PageId) => void;
}

export default function PoliticaPrivacidadPage({ onNavigate }: PoliticaPrivacidadPageProps) {
  const handleBack = () => {
    onNavigate('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pt-32 pb-20 md:pt-40 md:pb-28">
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        {/* Breadcrumb / Return */}
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-widest text-[#363D28]/70 hover:text-[#363D28] mb-8 transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          <span>Volver al inicio</span>
        </button>

        {/* Header */}
        <header className="border-b border-[#363D28]/15 pb-8 mb-10">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-6 h-[1.5px] bg-[#A18347]" aria-hidden="true" />
            <span className="text-xs font-sans tracking-[0.24em] uppercase text-[#363D28]/90 font-semibold">
              TRANSPARENCIA Y PROTECCIÓN DE DATOS
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#363D28] tracking-tight leading-tight mb-4">
            Política de Privacidad y Protección de Datos Personales
          </h1>

          <p className="text-sm font-sans text-[#363D28]/70">
            Conforme a la Ley N.º 29733 (Ley de Protección de Datos Personales de Perú) y su Reglamento aprobado
            mediante D. S. N.º 016-2024-JUS.
          </p>
          <p className="text-xs font-sans text-[#363D28]/60 mt-1">
            Última actualización: 26 de octubre de 2026.
          </p>
        </header>

        {/* Content sections */}
        <div className="prose prose-stone max-w-none text-sm sm:text-base font-sans text-[#363D28]/85 font-light leading-relaxed space-y-8">
          {/* Section 1 */}
          <section className="bg-[#FAF7F2] p-6 sm:p-8 rounded-2xl border border-[#363D28]/10 space-y-3">
            <h2 className="text-xl sm:text-2xl font-serif text-[#363D28] font-normal">
              1. Identificación del Responsable del Tratamiento
            </h2>
            <p>
              El presente sitio web es titularidad y responsabilidad de <strong>Anatolia Zapata</strong> (en adelante, «RAÍZ»),
              con correo comercial oficial de contacto: <a href="mailto:raiz@anatoliazapata.com" className="text-[#363D28] font-medium underline underline-offset-2">raiz@anatoliazapata.com</a>{' '}
              y canal formal para solicitudes de privacidad y reclamos: <a href="mailto:raizanatolia@gmail.com" className="text-[#363D28] font-medium underline underline-offset-2">raizanatolia@gmail.com</a>.
            </p>
            <div className="text-xs text-[#363D28]/70 bg-[#F2EBDD]/60 p-3.5 rounded-xl border border-[#363D28]/10 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#7A5F2B] shrink-0 mt-0.5" />
              <span>
                <strong>Nota de transparencia:</strong> Los datos registrales complementarios (RUC y razón social formal) se encuentran sujetos a confirmación y validación final por la titular en el marco de sus actividades profesionales en Perú.
              </span>
            </div>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-serif text-[#363D28] font-normal">
              2. Datos Personales que se Recopilan
            </h2>
            <p>
              A través de los formularios disponibles en este sitio web (páginas <em>Personas</em>, <em>Organizaciones</em>, <em>Viaje RAÍZ</em>, <em>Contacto</em> y <em>Sesión de Claridad (/agenda/)</em>), únicamente se solicita y recopila la información estrictamente necesaria para atender tus consultas o evaluar tu solicitud de sesión:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base">
              <li><strong>Nombre y apellidos</strong>: para identificarte y dirigirnos a ti con cercanía y respeto.</li>
              <li><strong>Correo electrónico</strong>: para responder a tu inquietud, confirmar seguimiento o compartir información solicitada.</li>
              <li><strong>Número de WhatsApp (con prefijo internacional)</strong>: en la solicitud de Sesión de Claridad, para poder coordinar contigo la verificación manual de pago y el acceso a la agenda.</li>
              <li><strong>Organización / Empresa</strong>: únicamente en los formularios de organizaciones, para comprender el contexto de tu equipo.</li>
              <li><strong>Motivo de consulta, respuestas de contexto y notas opcionales</strong>: para conocer brevemente qué te gustaría trabajar antes de conversar.</li>
            </ul>
            <p className="text-xs text-[#363D28]/70">
              No solicitamos datos sensibles (salud clínica, datos bancarios, opiniones políticas, convicciones religiosas o información personal de terceras personas) a través de nuestros formularios públicos.
            </p>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-serif text-[#363D28] font-normal">
              3. Finalidad del Tratamiento y Base Legal
            </h2>
            <p>
              Los datos facilitados serán tratados exclusivamente con las siguientes finalidades:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base">
              <li>Responder a las consultas, dudas o solicitudes de acompañamiento recibidas.</li>
              <li>Coordinar fechas y alcances para sesiones individuales de Viaje RAÍZ, Sesiones de Claridad o propuestas a medida para organizaciones.</li>
              <li>Enviar reflexiones, novedades y recursos de RAÍZ por correo <strong>únicamente</strong> si marcas de manera libre, opcional y separada la casilla correspondiente de comunicaciones.</li>
            </ul>
            <p>
              La base legal que legitima el tratamiento es el <strong>consentimiento libre, previo, expreso e informado</strong> otorgado por la persona usuaria al marcar afirmativamente la casilla de aceptación de esta Política y pulsar el botón de envío. La autorización de comunicaciones comerciales es completamente opcional y nunca condiciona la atención de tu consulta ni la coordinación de una sesión.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-serif text-[#363D28] font-normal">
              4. Proveedores y Transferencias de Datos
            </h2>
            <p>
              Para operar este sitio web de manera segura y eficiente, se emplean servicios tecnológicos de terceros debidamente seleccionados:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base">
              <li><strong>Infraestructura de recepción de consultas (Cloudflare Workers y/o FormSubmit.co)</strong>: servicio encargado de validar y transmitir tus formularios al buzón oficial (<code className="text-xs bg-[#FAF7F2] px-1 py-0.5 rounded">raiz@anatoliazapata.com</code>).</li>
              <li><strong>Brevo (gestión operativa de contactos y correo transaccional)</strong>: recibe únicamente datos operativos mínimos (nombre, correo, origen web, fecha de consulta, versión de política aceptada y preferencia de comunicaciones), aislando por completo tus notas libres, teléfono de WhatsApp y respuestas privadas de la Sesión de Claridad del perfil CRM, y respetando cualquier solicitud previa de baja.</li>
              <li><strong>WhatsApp (Meta Platforms)</strong>: canal externo de mensajería directa que solo se abre si tú pulsas voluntariamente el botón de coordinación o respaldo, sin transferir automáticamente el contenido de tus formularios en la URL del enlace.</li>
              <li><strong>GitHub Pages y Cloudflare</strong>: alojamiento estático del sitio y entrega segura con cabeceras de protección web.</li>
              <li><strong>Cloudinary</strong>: red de entrega de contenido (CDN) empleada exclusivamente para optimizar y servir imágenes estáticas oficiales.</li>
              <li><strong>Metricool y Meta Pixel (solo bajo consentimiento previo)</strong>: herramientas opcionales de analítica y medición publicitaria descritas en el apartado 7, que permanecen desactivadas hasta tu autorización expresa.</li>
            </ul>
            <p>
              No vendemos, alquilamos ni cedemos tus datos personales a intermediarios comerciales ni terceros no autorizados.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-serif text-[#363D28] font-normal">
              5. Plazo de Conservación y Medidas de Seguridad
            </h2>
            <p>
              Los datos personales se conservarán mientras se mantenga la comunicación o relación entre las partes, o hasta que el titular de los datos ejerza su derecho de cancelación o supresión.
            </p>
            <p>
              RAÍZ adopta medidas técnicas y organizativas razonables, diligentes y proporcionadas para proteger los datos personales contra accesos no autorizados, pérdidas o alteraciones. De acuerdo con las buenas prácticas de la industria y la normativa peruana, se reconoce que ningún sistema tecnológico en internet ofrece seguridad absoluta, por lo que nos comprometemos a mantener un estándar riguroso y transparente de cuidado y reserva profesional.
            </p>
          </section>

          {/* Section 6 */}
          <section className="bg-[#FAF7F2] p-6 sm:p-8 rounded-2xl border border-[#363D28]/10 space-y-3">
            <h2 className="text-xl sm:text-2xl font-serif text-[#363D28] font-normal">
              6. Ejercicio de Derechos ARCO
            </h2>
            <p>
              Conforme a la Ley N.º 29733, puedes ejercer en cualquier momento y de forma gratuita tus derechos de:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-[#F2EBDD]/60 border border-[#363D28]/10">
                <strong className="block text-[#363D28] font-medium mb-0.5">Acceso</strong>
                Conocer qué datos personales tuyos están siendo tratados y las condiciones del tratamiento.
              </div>
              <div className="p-3 rounded-xl bg-[#F2EBDD]/60 border border-[#363D28]/10">
                <strong className="block text-[#363D28] font-medium mb-0.5">Rectificación</strong>
                Actualizar o corregir datos inexactos, erróneos o incompletos.
              </div>
              <div className="p-3 rounded-xl bg-[#F2EBDD]/60 border border-[#363D28]/10">
                <strong className="block text-[#363D28] font-medium mb-0.5">Cancelación (Supresión)</strong>
                Solicitar la eliminación de tus datos cuando hayan dejado de ser necesarios.
              </div>
              <div className="p-3 rounded-xl bg-[#F2EBDD]/60 border border-[#363D28]/10">
                <strong className="block text-[#363D28] font-medium mb-0.5">Oposición</strong>
                Oponerte al tratamiento de tus datos por motivos fundados y legítimos.
              </div>
            </div>
            <p className="pt-2 text-sm">
              Para ejercer cualquiera de estos derechos, envía una solicitud escrita con tu nombre y el detalle de tu pedido al correo oficial:
            </p>
            <div className="pt-1">
              <a
                href="mailto:raizanatolia@gmail.com?subject=Solicitud%20Derechos%20ARCO%20-%20RA%C3%8DZ"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#363D28] text-[#F2EBDD] hover:bg-[#222719] transition-all"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Escribir a raizanatolia@gmail.com</span>
              </a>
            </div>
          </section>

          {/* Section 7 */}
          <section className="bg-[#FAF7F2] p-6 sm:p-8 rounded-2xl border border-[#363D28]/10 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#5A6836]" aria-hidden="true" />
              <h2 className="text-xl sm:text-2xl font-serif text-[#363D28] font-normal">
                7. Cookies, Almacenamiento Local y Medición Opcional
              </h2>
            </div>
            <p>
              En este sitio distinguimos con total claridad entre el almacenamiento técnico indispensable y las tecnologías opcionales de analítica y publicidad. <strong>Ambas categorías opcionales permanecen desactivadas por defecto</strong> hasta que tú eliges activarlas desde el aviso de privacidad o desde el pie de página.
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
              <li>
                <strong>Almacenamiento técnico necesario</strong>: guarda tu elección de privacidad (<code className="text-xs bg-[#F2EBDD] px-1 py-0.5 rounded">localStorage</code>) y conserva únicamente parámetros estándar de origen de campaña (<code className="text-xs bg-[#F2EBDD] px-1 py-0.5 rounded">utm_*</code> sin datos personales) durante tu sesión de navegación para mantener coherencia en los formularios.
              </li>
              <li>
                <strong>Analítica (Metricool) — opcional</strong>: si decides aceptarla, carga el script estadístico de Metricool en el dominio oficial para obtener métricas agregadas de páginas visitadas y lecturas generales.
              </li>
              <li>
                <strong>Publicidad y atribución (Meta Pixel) — opcional</strong>: si decides aceptarla, permite medir vistas de página, el envío aceptado del formulario de Sesión de Claridad (<em>Lead</em>) y la acción voluntaria de pulsar el botón de coordinación por WhatsApp (<em>Contact</em>). No enviamos coincidencias avanzadas con nombres, correos o teléfonos, ni compartimos tus respuestas del formulario con plataformas publicitarias.
              </li>
            </ul>
            <p className="text-sm">
              Puedes aceptar, rechazar o configurar estas categorías por separado en cualquier momento sin perder el acceso a ningún contenido ni formulario del sitio.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={openPrivacyPreferencesModal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase border border-[#363D28]/30 text-[#363D28] hover:bg-[#363D28] hover:text-[#F2EBDD] transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cambiar preferencias de privacidad</span>
              </button>
            </div>
          </section>
        </div>

        {/* Footer of legal page */}
        <div className="mt-12 pt-8 border-t border-[#363D28]/15 flex items-center justify-between flex-wrap gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-widest text-[#363D28] font-semibold hover:text-[#7A5F2B] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Regresar a la página principal</span>
          </button>

          <span className="text-xs font-sans text-[#363D28]/60">
            RAÍZ · Anatolia Zapata
          </span>
        </div>
      </div>
    </div>
  );
}
