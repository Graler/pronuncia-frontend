import { Explanation } from '../../domain/explanation';

export interface ExplanationGateway {
  /** Lança LookupError quando não consegue devolver a explicação. */
  explain(text: string): Promise<Explanation>;
}
