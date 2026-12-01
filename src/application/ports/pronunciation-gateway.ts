import { Pronunciation } from '../../domain/pronunciation';

export interface PronunciationGateway {
  /** Lança LookupError quando não consegue devolver a pronúncia. */
  lookup(text: string): Promise<Pronunciation>;
}
