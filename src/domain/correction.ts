// Espelha o que o backend aceita em uma busca (Phrase.create): letras sem acento, apóstrofo, hífen e pontuação simples.
const SEARCHABLE = /^[A-Za-z'‘’ \-.,!?;:]+$/;
const HAS_LETTER = /[A-Za-z]/;
const MAX_LENGTH = 200;

/** O servidor aceitaria buscar este texto? Evita um botão de correção que leva a um erro. */
export function isSearchable(text: string): boolean {
  const trimmed = text.trim();
  return trimmed.length > 0 && trimmed.length <= MAX_LENGTH && SEARCHABLE.test(trimmed) && HAS_LETTER.test(trimmed);
}

/**
 * Decide qual correção mostrar. `explanation` é a correção do Claude: `null` quer dizer "o texto está certo"
 * e `undefined`, "ainda sem resposta" (carregando, falhou ou IA desligada), caso em que vale a do dicionário.
 */
export function chooseCorrection(dictionary: string | null, explanation: string | null | undefined): string | null {
  const candidate = explanation !== undefined ? explanation : dictionary;
  return candidate !== null && isSearchable(candidate) ? candidate : null;
}

export interface DiffWord {
  text: string;
  changed: boolean;
}

function words(text: string): string[] {
  return text.split(/\s+/).filter(word => word !== '');
}

/** Maiúscula e pontuação não contam como diferença. */
function key(word: string): string {
  return word.toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z'-]/g, '');
}

/** Cada palavra da forma corrigida, marcando as que não estão na subsequência comum mais longa com a digitada. */
export function diffWords(typed: string, corrected: string): DiffWord[] {
  const a = words(typed).map(key);
  const target = words(corrected);
  const b = target.map(key);

  // lcs[i][j]: tamanho da subsequência comum de a[i..] e b[j..].
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }

  const kept = new Set<number>();
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) {
      kept.add(j);
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  return target.map((text, index) => ({ text, changed: !kept.has(index) }));
}
