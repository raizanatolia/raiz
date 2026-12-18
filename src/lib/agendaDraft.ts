import type { ClarityQuestion } from '../config/claritySession';
import type { PageId } from '../data/content';

export type AgendaQuestionAnswers = Record<ClarityQuestion['id'], string>;

export interface AgendaFormDraft {
  nombre: string;
  email: string;
  whatsapp: string;
  answers: AgendaQuestionAnswers;
  additionalNotes: string;
  privacyAccepted: boolean;
  marketingAccepted: boolean;
}

const EMPTY_ANSWERS: AgendaQuestionAnswers = {
  focusArea: '',
  changeStage: '',
  startTimeline: '',
  viajeInvestmentRange: '',
};

/**
 * Estado efímero únicamente en memoria de la sesión actual de SPA.
 * Permite ir a /terminos-y-condiciones/ o /politica-de-privacidad/ y volver
 * a /agenda/ conservando las respuestas ingresadas sin persistir datos
 * personales en localStorage ni sessionStorage.
 */
let inMemoryAgendaDraft: AgendaFormDraft | null = null;
let returnDestination: PageId | null = null;

export function getAgendaDraft(): AgendaFormDraft {
  if (!inMemoryAgendaDraft) {
    return {
      nombre: '',
      email: '',
      whatsapp: '',
      answers: { ...EMPTY_ANSWERS },
      additionalNotes: '',
      privacyAccepted: false,
      marketingAccepted: false,
    };
  }
  return {
    ...inMemoryAgendaDraft,
    answers: { ...inMemoryAgendaDraft.answers },
  };
}

export function saveAgendaDraft(draft: AgendaFormDraft): void {
  inMemoryAgendaDraft = {
    ...draft,
    answers: { ...draft.answers },
  };
}

export function clearAgendaDraft(): void {
  inMemoryAgendaDraft = null;
}

export function setLegalReturnContext(page: PageId | null): void {
  returnDestination = page;
}

export function getLegalReturnContext(): PageId | null {
  return returnDestination;
}
