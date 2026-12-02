import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LookupPronunciation } from '../../src/application/use-cases/lookup-pronunciation';
import { LookupError } from '../../src/domain/lookup-error';
import { usePronunciationLookup } from '../../src/presentation/hooks/use-pronunciation-lookup';
import { DeferredGateway } from '../support/deferred-gateway';
import { phrasePronunciation, waterPronunciation } from '../support/pronunciation-fixtures';

describe('usePronunciationLookup', () => {
  it('passa por carregando e termina com o resultado', async () => {
    const gateway = new DeferredGateway();
    const { result } = renderHook(() => usePronunciationLookup(new LookupPronunciation(gateway)));
    expect(result.current.state).toEqual({ status: 'idle' });

    act(() => void result.current.search('water'));
    expect(result.current.state).toEqual({ status: 'loading' });

    await act(async () => gateway.pending[0].resolve(waterPronunciation));
    expect(result.current.state).toEqual({ status: 'success', pronunciation: waterPronunciation });
  });

  it('termina com o erro e sua mensagem', async () => {
    const gateway = new DeferredGateway();
    const { result } = renderHook(() => usePronunciationLookup(new LookupPronunciation(gateway)));

    act(() => void result.current.search('zzzz'));
    await act(async () => gateway.pending[0].reject(new LookupError('not_found', 'Não encontramos essa palavra no dicionário.')));
    expect(result.current.state).toEqual({
      status: 'error',
      kind: 'not_found',
      message: 'Não encontramos essa palavra no dicionário.',
      suggestion: null,
    });
  });

  it('leva a sugestão do servidor para o estado de erro', async () => {
    const gateway = new DeferredGateway();
    const { result } = renderHook(() => usePronunciationLookup(new LookupPronunciation(gateway)));

    act(() => void result.current.search('watter'));
    await act(async () => gateway.pending[0].reject(new LookupError('not_found', 'x', 'water')));
    expect(result.current.state).toMatchObject({ status: 'error', kind: 'not_found', suggestion: 'water' });
  });

  it('ignora a resposta de uma busca antiga que chega depois da nova', async () => {
    const gateway = new DeferredGateway();
    const { result } = renderHook(() => usePronunciationLookup(new LookupPronunciation(gateway)));

    act(() => void result.current.search('water'));
    act(() => void result.current.search('I love Floripa!'));
    await act(async () => gateway.pending[1].resolve(phrasePronunciation));
    await act(async () => gateway.pending[0].resolve(waterPronunciation));

    await waitFor(() => expect(result.current.state).toEqual({ status: 'success', pronunciation: phrasePronunciation }));
  });

  it('trata erro inesperado como indisponível', async () => {
    const gateway = new DeferredGateway();
    const { result } = renderHook(() => usePronunciationLookup(new LookupPronunciation(gateway)));
    act(() => void result.current.search('water'));
    await act(async () => gateway.pending[0].reject(new Error('bug')));
    expect(result.current.state).toMatchObject({ status: 'error', kind: 'unavailable', suggestion: null });
  });
});
