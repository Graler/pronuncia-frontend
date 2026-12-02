/** Espelha o contrato de GET /explanations do pronuncia-backend. */
export interface Meaning {
  partOfSpeech: string;
  meaning: string;
  example: string;
  exampleTranslation: string;
}

export interface Explanation {
  translation: string;
  literalTranslation: string | null;
  isExpression: boolean;
  meanings: Meaning[];
  usageNotes: string[];
  relatedExpressions: string[];
  /** A frase inteira corrigida; null quando o texto está certo. */
  correction: string | null;
}
