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
  | 'poisoning-overdose'
  | 'major-injury';

export interface Match {
  id: RuleId;
  /** What matched: a listed phrase, or the words around a matching word pair. Without accents, apostrophes or capitals. */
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
