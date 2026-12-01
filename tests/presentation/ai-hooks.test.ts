import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AskTutor } from '../../src/application/use-cases/ask-tutor';
import { ExplainText } from '../../src/application/use-cases/explain-text';
import { Explanation } from '../../src/domain/explanation';
import { LookupError } from '../../src/domain/lookup-error';
import { useExplanation } from '../../src/presentation/hooks/use-explanation';
import { useTutorChat } from '../../src/presentation/hooks/use-tutor-chat';
import { breakALeg } from '../support/ai-fixtures';
import { deferred } from '../support/deferred';
import { FakeTutorGateway } from '../support/fake-tutor-gateway';

describe('useExplanation', () => {
  it('passa por carregando e ignora a resposta de uma busca antiga', async () => {
    const { pending, next } = deferred<Explanation>();
    const useCase = new ExplainText({ explain: next });
    const { result } = renderHook(() => useExplanation(useCase));
    expect(result.current.state).toEqual({ status: 'idle' });

    act(() => void result.current.explain('run'));
    act(() => void result.current.explain('break a leg'));
    expect(result.current.state).toEqual({ status: 'loading' });

    await act(async () => pending[1].resolve(breakALeg));
    await act(async () => pending[0].resolve({ ...breakALeg, translation: 'correr' }));
    expect(result.current.state).toEqual({ status: 'success', explanation: breakALeg });
  });

  it('guarda o tipo do erro', async () => {
    const { pending, next } = deferred<Explanation>();
    const useCase = new ExplainText({ explain: next });
    const { result } = renderHook(() => useExplanation(useCase));
    act(() => void result.current.explain('run'));
    await act(async () => pending[0].reject(new LookupError('ai_unavailable', 'fora')));
    expect(result.current.state).toEqual({ status: 'error', kind: 'ai_unavailable' });
  });
});

describe('useTutorChat', () => {
  it('acumula perguntas e respostas', async () => {
    const gateway = new FakeTutorGateway('Sim.');
    const useCase = new AskTutor(gateway);
    const { result } = renderHook(() => useTutorChat(useCase));

    await act(async () => void (await result.current.send('run', 'um?')));
    await act(async () => void (await result.current.send('run', 'dois?')));

    expect(result.current.messages.map(message => message.content)).toEqual(['um?', 'Sim.', 'dois?', 'Sim.']);
    expect(gateway.calls[1].messages).toHaveLength(3);
    expect(result.current.pending).toBeNull();
  });

  it('mostra o erro e não guarda a pergunta que falhou', async () => {
    const gateway = new FakeTutorGateway();
    gateway.error = new LookupError('unavailable', 'Não foi possível falar com o servidor. Tente de novo.');
    const useCase = new AskTutor(gateway);
    const { result } = renderHook(() => useTutorChat(useCase));

    let sent: boolean | undefined;
    await act(async () => void (sent = await result.current.send('run', 'um?')));

    expect(sent).toBe(false);
    expect(result.current.messages).toEqual([]);
    expect(result.current.error).toBe('Não foi possível falar com o servidor. Tente de novo.');
  });

  it('não envia outra pergunta enquanto espera a resposta', async () => {
    const { pending, next } = deferred<string>();
    const useCase = new AskTutor({ ask: next });
    const { result } = renderHook(() => useTutorChat(useCase));

    act(() => void result.current.send('run', 'um?'));
    act(() => void result.current.send('run', 'dois?'));
    expect(pending).toHaveLength(1);
    expect(result.current.pending).toBe('um?');
  });

  it('descarta a resposta que chega depois de limpar a conversa', async () => {
    const { pending, next } = deferred<string>();
    const useCase = new AskTutor({ ask: next });
    const { result } = renderHook(() => useTutorChat(useCase));

    act(() => void result.current.send('run', 'um?'));
    act(() => result.current.reset());
    await act(async () => pending[0].resolve('atrasada'));

    expect(result.current.messages).toEqual([]);
    act(() => void result.current.send('walk', 'dois?'));
    expect(pending).toHaveLength(2);
  });
});
