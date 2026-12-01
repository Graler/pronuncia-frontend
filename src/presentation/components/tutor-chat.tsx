import { FormEvent, useState } from 'react';
import { ChatMessage } from '../../domain/chat-message';

const SUGGESTIONS = ['Me dê mais exemplos', 'Quando uso isso?', 'Tem gíria parecida?'];

interface TutorChatProps {
  /** O texto buscado, sobre o qual as perguntas são feitas. */
  subject: string;
  messages: ChatMessage[];
  pending: string | null;
  error: string | null;
  onAsk: (question: string) => Promise<boolean>;
}

export function TutorChat({ subject, messages, pending, error, onAsk }: TutorChatProps) {
  const [draft, setDraft] = useState('');
  const waiting = pending !== null;
  const empty = messages.length === 0 && !waiting;

  async function ask(question: string) {
    const sent = await onAsk(question);
    // Falhou: devolve a pergunta ao campo, sem apagar o que já foi digitado depois.
    if (!sent) setDraft(current => current || question);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (waiting || draft.trim() === '') return;
    setDraft('');
    void ask(draft);
  }

  return (
    <section className="chat" aria-label="Tira-dúvidas">
      <h2 className="section__title">Tire suas dúvidas</h2>

      <div className="chat__body">
        {empty && (
          <p className="chat__empty">
            Pergunte o que quiser sobre <span lang="en">“{subject}”</span>: quando usar, gírias, diferenças.
          </p>
        )}
        <ul className="chat__messages" aria-live="polite">
          {messages.map((message, index) => (
            <ChatBubble key={index} message={message} />
          ))}
          {pending !== null && <ChatBubble message={{ role: 'user', content: pending }} />}
        </ul>
        {waiting && (
          <p className="chat__thinking loading-line" role="status">
            Pensando…
          </p>
        )}
      </div>

      {error && (
        <p className="chat__error" role="alert">
          {error}
        </p>
      )}

      <div className="chat__suggestions">
        {SUGGESTIONS.map(suggestion => (
          <button
            key={suggestion}
            type="button"
            className="chip"
            disabled={waiting}
            onClick={() => void onAsk(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="chat__form">
        <label htmlFor="question" className="visually-hidden">
          Sua dúvida
        </label>
        <input
          id="question"
          className="chat__input"
          value={draft}
          onChange={event => setDraft(event.target.value)}
          maxLength={1000}
          autoComplete="off"
          placeholder="Qual a diferença para…?"
        />
        <button type="submit" className="button button--primary" disabled={waiting}>
          Perguntar
        </button>
      </form>
    </section>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  return (
    <li className={`chat__message chat__message--${message.role}`}>
      <span className="chat__author">{message.role === 'user' ? 'Você' : 'Professor'}</span>
      <p className="chat__text">{message.content}</p>
    </li>
  );
}
