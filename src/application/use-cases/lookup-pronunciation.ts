import { LookupError } from '../../domain/lookup-error';
import { Pronunciation } from '../../domain/pronunciation';
import { PronunciationGateway } from '../ports/pronunciation-gateway';

export class LookupPronunciation {
  constructor(private readonly gateway: PronunciationGateway) {}

  async execute(rawText: string): Promise<Pronunciation> {
    const text = rawText.trim();
    if (text === '') throw new LookupError('invalid_text', 'Digite uma palavra ou frase em inglês.');
    return this.gateway.lookup(text);
  }
}
