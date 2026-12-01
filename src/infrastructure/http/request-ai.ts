import { LookupError } from '../../domain/lookup-error';
import { serverMessage } from './server-message';

const UNAVAILABLE_MESSAGE = 'Não foi possível falar com o servidor. Tente de novo.';
const AI_UNAVAILABLE_MESSAGE = 'A inteligência artificial está indisponível no momento.';

/** Chama uma rota da IA e transforma qualquer falha em LookupError. */
export async function requestAi<T>(fetchFn: typeof fetch, url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetchFn(url, init);
  } catch {
    throw new LookupError('unavailable', UNAVAILABLE_MESSAGE);
  }

  if (response.status === 503) throw new LookupError('ai_unavailable', AI_UNAVAILABLE_MESSAGE);
  if (response.status === 400) {
    const message = await serverMessage(response);
    if (message) throw new LookupError('invalid_text', message);
  }
  if (!response.ok) throw new LookupError('unavailable', UNAVAILABLE_MESSAGE);

  try {
    return (await response.json()) as T;
  } catch {
    throw new LookupError('unavailable', UNAVAILABLE_MESSAGE);
  }
}
