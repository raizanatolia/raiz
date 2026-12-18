/**
 * Fuente única de verdad para la Sesión de Claridad de RAÍZ · Anatolia Zapata.
 * Centraliza duración, inversión, moneda, modalidad, mensaje de WhatsApp y preguntas del formulario.
 */

export const CLARITY_SESSION_CONFIG = {
  name: 'Sesión de claridad',
  modality: 'Online',
  durationMinutes: 40,
  durationLabel: '40 minutos',
  priceAmount: 25,
  priceCurrency: 'USD',
  priceDisplay: 'US$25',
  summaryLine: 'Sesión de claridad · Online · 40 minutos',
  investmentLine: 'Inversión de US$25',
  viajeRaizDiscountNote:
    'Si decides iniciar Viaje RAÍZ, los US$25 se descuentan del valor del programa.',
  whatsappConfirmationMessage:
    'Hola, Anatolia 🌱 Ya completé el formulario y quiero coordinar el pago de US$25 para mi sesión de claridad de 40 minutos. ¿Me compartes los medios de pago?',
} as const;

export interface ClarityQuestion {
  id: 'focusArea' | 'changeStage' | 'startTimeline' | 'viajeInvestmentRange';
  number: string;
  label: string;
  options: readonly string[];
  helperNote?: string;
}

export const CLARITY_QUESTIONS: readonly ClarityQuestion[] = [
  {
    id: 'focusArea',
    number: '1',
    label: '¿Qué te gustaría trabajar en este momento?',
    options: [
      'Claridad para tomar decisiones',
      'Gestionar mis emociones y la culpa',
      'Encontrar equilibrio entre mi vida personal, familiar y laboral',
      'Recuperar mi motivación y dirección',
      'Dejar de postergarme y pasar a la acción',
      'Otro',
    ],
  },
  {
    id: 'changeStage',
    number: '2',
    label: '¿En qué momento te encuentras respecto a ese cambio?',
    options: [
      'Quiero empezar pronto',
      'Estoy buscando cómo hacerlo',
      'Estoy explorando opciones',
      'Todavía no sé por dónde empezar',
    ],
  },
  {
    id: 'startTimeline',
    number: '3',
    label: 'Si encuentras el acompañamiento adecuado, ¿cuándo te gustaría comenzar?',
    options: [
      'Lo antes posible',
      'En los próximos 30 días',
      'En los próximos 3 meses',
      'Más adelante',
    ],
  },
  {
    id: 'viajeInvestmentRange',
    number: '4',
    label:
      '¿Qué rango de inversión podrías considerar actualmente para un proceso de acompañamiento de tres meses como Viaje RAÍZ?',
    options: [
      'Menos de US$900',
      'Entre US$900 y US$1,199',
      'Entre US$1,200 y US$1,499',
      'US$1,500 o más',
      'Necesitaría conocer las opciones de pago',
    ],
    helperNote:
      'Esta pregunta se refiere al programa de tres meses. Tu sesión de claridad cuesta US$25, cualquiera que sea tu respuesta.',
  },
] as const;

export const CLARITY_OPTIONAL_QUESTION = {
  id: 'additionalNotes',
  number: '5',
  label: '¿Hay algo más que te gustaría que conversemos?',
  helperText:
    'Campo opcional. Por tu privacidad, evita incluir datos clínicos, bancarios o información personal de terceras personas.',
  maxLength: 600,
} as const;
