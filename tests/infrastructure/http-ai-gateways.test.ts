import { describe, expect, it } from 'vitest';
import { HttpExplanationGateway } from '../../src/infrastructure/http/http-explanation-gateway';
import { HttpTutorGateway } from '../../src/infrastructure/http/http-tutor-gateway';
import { breakALeg } from '../support/ai-fixtures';

function fakeFetch(respond: () => Response | Error) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fn = (async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), init });
    const result = respond();
    if (result instanceof Error) throw result;
    return result;
  }) as typeof fetch;
  return { fn, calls };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const messages = [{ role: 'user' as const, content: 'É formal?' }];

describe('HttpExplanationGateway', () => {
  it('busca o texto codificado e devolve a explicação', async () => {
    const fetch = fakeFetch(() => json(breakALeg));
    expect(await new HttpExplanationGateway('http://api.local', fetch.fn).explain('break a leg')).toEqual(breakALeg);
    expect(fetch.calls[0].url).toBe('http://api.local/explanations?text=break%20a%20leg');
  });
});

describe('HttpTutorGateway', () => {
  it('envia o texto e a conversa em JSON e devolve a resposta', async () => {
    const fetch = fakeFetch(() => json({ reply: 'Não.' }));
    expect(await new HttpTutorGateway('http://api.local', fetch.fn).ask('run', messages)).toBe('Não.');

    const [{ url, init }] = fetch.calls;
    expect(url).toBe('http://api.local/tutor/messages');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(String(init?.body))).toEqual({ text: 'run', messages });
  });
});

describe('erros dos gateways da IA', () => {
  const ask = (respond: () => Response | Error) =>
    new HttpTutorGateway('http://api.local', fakeFetch(respond).fn).ask('run', messages).catch((error: unknown) => error);

  it('503 vira IA indisponível', async () => {
    expect(await ask(() => json({ error: { code: 'ai_unavailable', message: 'x' } }, 503))).toMatchObject({
      kind: 'ai_unavailable',
      message: 'A inteligência artificial está indisponível no momento.',
    });
  });

  it('400 usa a mensagem do servidor', async () => {
    const message = 'Cada mensagem aceita no máximo 1000 caracteres.';
    expect(await ask(() => json({ error: { code: 'invalid_conversation', message } }, 400))).toMatchObject({
      kind: 'invalid_text',
      message,
    });
  });

  it.each([
    ['erro 500', () => json({}, 500)],
    ['servidor fora do ar', () => new TypeError('Failed to fetch')],
    ['200 sem JSON', () => new Response('oops')],
  ])('%s vira indisponível', async (_label, respond) => {
    expect(await ask(respond)).toMatchObject({ kind: 'unavailable' });
  });
});
