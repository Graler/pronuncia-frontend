import { ChatMessage } from '../../domain/chat-message';
import { LookupError } from '../../domain/lookup-error';
import { TutorGateway } from '../ports/tutor-gateway';

// O servidor aceita até 20 mensagens alternadas terminando em pergunta: na prática, 19.
const MAX_MESSAGES = 19;

export class AskTutor {
  constructor(private readonly gateway: TutorGateway) {}

  /** Devolve as duas mensagens novas da conversa: a pergunta e a resposta. */
  async execute(text: string, history: ChatMessage[], rawQuestion: string): Promise<ChatMessage[]> {
    const content = rawQuestion.trim();
    if (content === '') throw new LookupError('invalid_text', 'Escreva uma pergunta.');

    const question: ChatMessage = { role: 'user', content };
    // O histórico vem em pares; cortar uma quantidade ímpar do total de 19 mantém uma pergunta no começo.
    const messages = [...history, question].slice(-MAX_MESSAGES);
    const reply = await this.gateway.ask(text, messages);
    return [question, { role: 'assistant', content: reply }];
  }
}
