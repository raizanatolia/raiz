/**
 * Configuración centralizada de datos legales oficiales e institucionales
 * de RAÍZ · Anatolia Zapata.
 *
 * Centraliza razón social, RUC, domicilio fiscal, canales oficiales de contacto,
 * fechas configurables de actualización y parámetros extensibles del
 * Libro de Reclamaciones para su reutilización consistente en páginas legales,
 * pie de página y metadatos estructurados.
 */

export const LEGAL_ENTITY = {
  brandName: 'RAÍZ · Anatolia Zapata',
  shortBrand: 'RAÍZ',
  founderName: 'Anatolia Zapata',
  legalName: 'ANATOSUMA S.A.C.',
  ruc: '20613015052',
  country: 'Perú',
  fiscalAddress:
    'Av. San Borja Norte N.º 1250, Dpto. 202, Urb. San Borja, San Borja, Lima, Perú.',
  postalAddress: {
    streetAddress: 'Av. San Borja Norte N.º 1250, Dpto. 202, Urb. San Borja',
    addressLocality: 'San Borja',
    addressRegion: 'Lima',
    addressCountry: 'PE',
  },
  corporateEmail: 'raiz@anatoliazapata.com',
  privacyAndClaimsEmail: 'raizanatolia@gmail.com',
  whatsappDisplay: '+51 949 465 083',
  whatsappDigits: '51949465083',
  whatsappUrl: 'https://wa.me/51949465083',
  websiteUrl: 'https://anatoliazapata.com/',
} as const;

export const LEGAL_DATES = {
  termsLastUpdated: 'Documento sujeto a revisión y aprobación final',
  privacyLastUpdated: 'Documento sujeto a revisión y aprobación final',
  libroLastUpdated: 'Documento sujeto a revisión y aprobación final',
} as const;

export const LEGAL_REVIEW_STATUS = {
  isPendingFinalApproval: true,
  commercialTermsNote:
    'Versión preparada para revisión editorial y validación final de condiciones comerciales por parte de la titular antes de su publicación definitiva.',
} as const;

export const LIBRO_RECLAMACIONES_CONFIG = {
  /**
   * Campo preparado para enlazar un futuro formulario virtual oficial con
   * numeración correlativa automática. Mientras sea null, el sitio utiliza
   * el canal directo por correo electrónico sin mostrar enlaces rotos ni
   * simular constancias correlativas automáticas.
   */
  officialVirtualFormUrl: null as string | null,
  isAutomatedSystemImplemented: false,
  responseDeadlineBusinessDays: 15,
  intakeEmail: LEGAL_ENTITY.privacyAndClaimsEmail,
  corporateEmail: LEGAL_ENTITY.corporateEmail,
  whatsappDisplay: LEGAL_ENTITY.whatsappDisplay,
  whatsappUrl: LEGAL_ENTITY.whatsappUrl,
} as const;
