import { Explanation } from '../../domain/explanation';
import { LookupError } from '../../domain/lookup-error';
import { ExplanationGateway } from '../ports/explanation-gateway';

export class ExplainText {
  constructor(private readonly gateway: ExplanationGateway) {}

  async execute(rawText: string): Promise<Explanation> {
    const text = rawText.trim();
    if (text === '') throw new LookupError('invalid_text', 'Digite uma palavra ou frase em inglês.');
    return this.gateway.explain(text);
  }
}
