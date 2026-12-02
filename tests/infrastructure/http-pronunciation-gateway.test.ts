import { describe, expect, it } from 'vitest';
import { LookupError } from '../../src/domain/lookup-error';
import { HttpPronunciationGateway } from '../../src/infrastructure/http/http-pronunciation-gateway';
import { phrasePronunciation } from '../support/pronunciation-fixtures';

function fakeFetch(respond: () => Response | Error) {
  const urls: string[] = [];
  const fn = (async (input: string | URL | Request) => {
    urls.push(String(input));
    const result = respond();
    if (result instanceof Error) throw result;
    return result;
  }) as typeof fetch;
  return { fn, urls };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const lookupError = (gateway: HttpPronunciationGateway) => gateway.lookup('x').catch((error: unknown) => error);

describe('HttpPronunciationGateway', () => {
  it('busca o texto codificado e devolve a pronúncia', async () => {
    const fetch = fakeFetch(() => json(phrasePronunciation));
    const gateway = new HttpPronunciationGateway('http://api.local', fetch.fn);

    expect(await gateway.lookup('I love Floripa!')).toEqual(phrasePronunciation);
    expect(fetch.urls).toEqual(['http://api.local/pronunciations?text=I%20love%20Floripa!']);
  });

  it('usa a mensagem do servidor para texto inválido', async () => {
    const message = 'Use apenas letras sem acento, apóstrofo, hífen e pontuação simples.';
    const fetch = fakeFetch(() => json({ error: { code: 'invalid_text', message } }, 400));
    const error = await lookupError(new HttpPronunciationGateway('http://api.local', fetch.fn));
    expect(error).toBeInstanceOf(LookupError);
    expect(error).toMatchObject({ kind: 'invalid_text', message });
  });

  it('traduz 404 para não encontrado', async () => {
    const fetch = fakeFetch(() => json({ error: { code: 'word_not_found', message: 'x' } }, 404));
    expect(await lookupError(new HttpPronunciationGateway('http://api.local', fetch.fn))).toMatchObject({
      kind: 'not_found',
      message: 'Não encontramos essa palavra no dicionário.',
    });
  });

  it('no 404 leva a sugestão do servidor no erro', async () => {
    const fetch = fakeFetch(() => json({ error: { code: 'word_not_found', message: 'x', suggestion: 'water' } }, 404));
    expect(await lookupError(new HttpPronunciationGateway('http://api.local', fetch.fn))).toMatchObject({
      kind: 'not_found',
      suggestion: 'water',
    });
  });

  it('no 404 sem sugestão, ou sem corpo, o erro leva suggestion null', async () => {
    const semCampo = fakeFetch(() => json({ error: { code: 'word_not_found', message: 'x' } }, 404));
    const semCorpo = fakeFetch(() => new Response('', { status: 404 }));
    expect(await lookupError(new HttpPronunciationGateway('http://api.local', semCampo.fn))).toMatchObject({ suggestion: null });
    expect(await lookupError(new HttpPronunciationGateway('http://api.local', semCorpo.fn))).toMatchObject({ suggestion: null });
  });

  it.each([
    ['erro 500', () => json({ error: { code: 'internal_error', message: 'Erro interno.' } }, 500)],
    ['backend fora do ar ou CORS', () => new TypeError('Failed to fetch')],
    ['400 sem corpo JSON', () => new Response('oops', { status: 400 })],
  ])('traduz %s para indisponível', async (_label, respond) => {
    expect(await lookupError(new HttpPronunciationGateway('http://api.local', fakeFetch(respond).fn))).toMatchObject({
      kind: 'unavailable',
      message: 'Não foi possível falar com o servidor. Tente de novo.',
    });
  });
});
