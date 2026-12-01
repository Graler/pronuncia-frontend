import { ExplanationGateway } from '../../application/ports/explanation-gateway';
import { Explanation } from '../../domain/explanation';
import { requestAi } from './request-ai';

export class HttpExplanationGateway implements ExplanationGateway {
  constructor(
    private readonly baseUrl: string,
    private readonly fetchFn: typeof fetch = (...args) => fetch(...args),
  ) {}

  explain(text: string): Promise<Explanation> {
    return requestAi<Explanation>(this.fetchFn, `${this.baseUrl}/explanations?text=${encodeURIComponent(text)}`);
  }
}
