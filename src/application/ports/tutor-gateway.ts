import { ChatMessage } from '../../domain/chat-message';

export interface TutorGateway {
  /** Resposta à última pergunta da conversa. Lança LookupError quando não consegue responder. */
  ask(text: string, messages: ChatMessage[]): Promise<string>;
}
