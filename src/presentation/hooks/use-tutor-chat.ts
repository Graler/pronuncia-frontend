import { useCallback, useRef, useState } from 'react';
import { AskTutor } from '../../application/use-cases/ask-tutor';
import { ChatMessage } from '../../domain/chat-message';
import { LookupError } from '../../domain/lookup-error';

const UNEXPECTED_MESSAGE = 'Não foi possível falar com o servidor. Tente de novo.';

export function useTutorChat(askTutor: AskTutor) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Refs: o envio precisa enxergar o valor atual, mesmo antes da próxima renderização.
  const history = useRef<ChatMessage[]>([]);
  const sending = useRef(false);
  const conversation = useRef(0);

  /** Devolve false quando a pergunta não foi respondida e deve voltar para o campo. */
  const send = useCallback(
    async (text: string, question: string): Promise<boolean> => {
      if (sending.current || question.trim() === '') return false;
      sending.current = true;
      const current = conversation.current;
      setPending(question.trim());
      setError(null);
      try {
        const added = await askTutor.execute(text, history.current, question);
        if (current !== conversation.current) return true;
        history.current = [...history.current, ...added];
        setMessages(history.current);
        return true;
      } catch (failure) {
        if (current !== conversation.current) return true;
        setError(failure instanceof LookupError ? failure.message : UNEXPECTED_MESSAGE);
        return false;
      } finally {
        if (current === conversation.current) {
          sending.current = false;
          setPending(null);
        }
      }
    },
    [askTutor],
  );

  /** Começa outra conversa; a resposta que ainda estiver a caminho é descartada. */
  const reset = useCallback(() => {
    conversation.current++;
    history.current = [];
    sending.current = false;
    setMessages([]);
    setPending(null);
    setError(null);
  }, []);

  return { messages, pending, error, send, reset };
}
