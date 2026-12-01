import { TutorGateway } from '../../src/application/ports/tutor-gateway';
import { ChatMessage } from '../../src/domain/chat-message';

export class FakeTutorGateway implements TutorGateway {
  readonly calls: { text: string; messages: ChatMessage[] }[] = [];
  error?: Error;

  constructor(public reply = 'É informal.') {}

  async ask(text: string, messages: ChatMessage[]): Promise<string> {
    this.calls.push({ text, messages });
    if (this.error) throw this.error;
    return this.reply;
  }
}
