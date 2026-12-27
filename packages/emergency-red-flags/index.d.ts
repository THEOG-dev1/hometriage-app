export type RuleId =
  | 'chest-pain'
  | 'breathing'
  | 'stroke'
  | 'severe-headache'
  | 'severe-bleeding'
  | 'self-harm'
  | 'loss-of-consciousness'
  | 'anaphylaxis'
  | 'blood-cough-vomit'
  | 'stiff-neck'
  | 'poisoning-overdose';

export interface Match {
  id: RuleId;
  /** The phrase that matched, without accents, apostrophes or capitals. */
  phrase: string;
  /** A short explanation to show to the person. */
  message: string;
}

export interface Result {
  emergency: boolean;
  matches: Match[];
}

export function checkEmergency(text: string, options?: { lang?: 'en' | 'es' | 'fr' }): Result;

export const RULE_IDS: RuleId[];
