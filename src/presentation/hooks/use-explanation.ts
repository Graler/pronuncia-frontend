import { useCallback, useRef, useState } from 'react';
import { ExplainText } from '../../application/use-cases/explain-text';
import { Explanation } from '../../domain/explanation';
import { LookupError, LookupErrorKind } from '../../domain/lookup-error';

export type ExplanationState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; explanation: Explanation }
  | { status: 'error'; kind: LookupErrorKind };

export function useExplanation(explainText: ExplainText) {
  const [state, setState] = useState<ExplanationState>({ status: 'idle' });
  // Só a busca mais recente pode atualizar a tela; respostas atrasadas são descartadas.
  const latestRequest = useRef(0);

  const explain = useCallback(
    async (text: string) => {
      const request = ++latestRequest.current;
      setState({ status: 'loading' });
      try {
        const explanation = await explainText.execute(text);
        if (request === latestRequest.current) setState({ status: 'success', explanation });
      } catch (error) {
        if (request !== latestRequest.current) return;
        setState({ status: 'error', kind: error instanceof LookupError ? error.kind : 'unavailable' });
      }
    },
    [explainText],
  );

  return { state, explain };
}
