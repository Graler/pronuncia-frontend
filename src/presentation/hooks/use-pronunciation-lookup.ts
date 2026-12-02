import { useCallback, useRef, useState } from 'react';
import { LookupPronunciation } from '../../application/use-cases/lookup-pronunciation';
import { LookupError, LookupErrorKind } from '../../domain/lookup-error';
import { Pronunciation } from '../../domain/pronunciation';

export type LookupState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; pronunciation: Pronunciation }
  | { status: 'error'; kind: LookupErrorKind; message: string; suggestion: string | null };

const UNEXPECTED_MESSAGE = 'Não foi possível falar com o servidor. Tente de novo.';

export function usePronunciationLookup(lookup: LookupPronunciation) {
  const [state, setState] = useState<LookupState>({ status: 'idle' });
  // Só a busca mais recente pode atualizar a tela; respostas atrasadas são descartadas.
  const latestRequest = useRef(0);

  const search = useCallback(
    async (text: string) => {
      const request = ++latestRequest.current;
      setState({ status: 'loading' });
      try {
        const pronunciation = await lookup.execute(text);
        if (request === latestRequest.current) setState({ status: 'success', pronunciation });
      } catch (error) {
        if (request !== latestRequest.current) return;
        setState(
          error instanceof LookupError
            ? { status: 'error', kind: error.kind, message: error.message, suggestion: error.suggestion }
            : { status: 'error', kind: 'unavailable', message: UNEXPECTED_MESSAGE, suggestion: null },
        );
      }
    },
    [lookup],
  );

  return { state, search };
}
