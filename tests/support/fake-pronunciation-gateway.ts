import { PronunciationGateway } from '../../src/application/ports/pronunciation-gateway';
import { Pronunciation } from '../../src/domain/pronunciation';

export class FakePronunciationGateway implements PronunciationGateway {
  readonly calls: string[] = [];
  error?: Error;

  constructor(public result?: Pronunciation) {}

  async lookup(text: string): Promise<Pronunciation> {
    this.calls.push(text);
    if (this.error) throw this.error;
    if (!this.result) throw new Error('FakePronunciationGateway sem resultado configurado');
    return this.result;
  }
}
