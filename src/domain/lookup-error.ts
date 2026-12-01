export type LookupErrorKind = 'invalid_text' | 'not_found' | 'unavailable' | 'ai_unavailable';

/** Falha ao falar com o servidor, com uma mensagem pronta para mostrar ao usuário. */
export class LookupError extends Error {
  constructor(
    readonly kind: LookupErrorKind,
    message: string,
  ) {
    super(message);
    this.name = 'LookupError';
  }
}
