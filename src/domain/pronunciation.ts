/** Espelha o contrato de GET /pronunciations do pronuncia-backend. */
export interface Syllable {
  text: string;
  stressed: boolean;
}

export type WordPronunciation =
  | { word: string; found: true; respelling: string; syllables: Syllable[]; ipa: string }
  | { word: string; found: false };

export interface SpecialSound {
  symbol: string;
  hint: string;
}

export interface Pronunciation {
  text: string;
  respelling: string;
  words: WordPronunciation[];
  specialSounds: SpecialSound[];
  /** O texto com as palavras escritas errado trocadas pelas certas; null quando o dicionário não tem o que sugerir. */
  suggestion: string | null;
  translation: string | null;
  audioUrl: string | null;
}
