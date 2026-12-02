export type LookupErrorKind = 'invalid_text' | 'not_found' | 'unavailable' | 'ai_unavailable';

/** Falha ao falar com o servidor, com uma mensagem pronta para mostrar ao usuário. */
export class LookupError extends Error {
  constructor(
    readonly kind: LookupErrorKind,
    message: string,
    /** Forma certa do que foi buscado, quando o servidor a conhece (só no não encontrado). */
    readonly suggestion: string | null = null,
  ) {
    super(message);
    this.name = 'LookupError';
  }
}
