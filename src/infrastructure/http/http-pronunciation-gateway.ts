import { PronunciationGateway } from '../../application/ports/pronunciation-gateway';
import { LookupError } from '../../domain/lookup-error';
import { Pronunciation } from '../../domain/pronunciation';
import { serverMessage, serverSuggestion } from './server-message';

const UNAVAILABLE_MESSAGE = 'Não foi possível falar com o servidor. Tente de novo.';

export class HttpPronunciationGateway implements PronunciationGateway {
  constructor(
    private readonly baseUrl: string,
    private readonly fetchFn: typeof fetch = (...args) => fetch(...args),
  ) {}

  async lookup(text: string): Promise<Pronunciation> {
    let response: Response;
    try {
      response = await this.fetchFn(`${this.baseUrl}/pronunciations?text=${encodeURIComponent(text)}`);
    } catch {
      // Backend fora do ar ou bloqueado por CORS: o navegador só entrega um TypeError.
      throw new LookupError('unavailable', UNAVAILABLE_MESSAGE);
    }

    if (response.ok) return (await response.json()) as Pronunciation;
    if (response.status === 404) {
      const suggestion = await serverSuggestion(response);
      throw new LookupError('not_found', 'Não encontramos essa palavra no dicionário.', suggestion);
    }
    if (response.status === 400) {
      const message = await serverMessage(response);
      if (message) throw new LookupError('invalid_text', message);
    }
    throw new LookupError('unavailable', UNAVAILABLE_MESSAGE);
  }
}
