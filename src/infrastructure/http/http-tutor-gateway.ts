import { TutorGateway } from '../../application/ports/tutor-gateway';
import { ChatMessage } from '../../domain/chat-message';
import { requestAi } from './request-ai';

export class HttpTutorGateway implements TutorGateway {
  constructor(
    private readonly baseUrl: string,
    private readonly fetchFn: typeof fetch = (...args) => fetch(...args),
  ) {}

  async ask(text: string, messages: ChatMessage[]): Promise<string> {
    const { reply } = await requestAi<{ reply: string }>(this.fetchFn, `${this.baseUrl}/tutor/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, messages }),
    });
    return reply;
  }
}
