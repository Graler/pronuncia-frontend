import { ExplanationGateway } from '../../src/application/ports/explanation-gateway';
import { Explanation } from '../../src/domain/explanation';
import { breakALeg } from './ai-fixtures';

export class FakeExplanationGateway implements ExplanationGateway {
  readonly calls: string[] = [];
  error?: Error;

  constructor(public result: Explanation = breakALeg) {}

  async explain(text: string): Promise<Explanation> {
    this.calls.push(text);
    if (this.error) throw this.error;
    return this.result;
  }
}
