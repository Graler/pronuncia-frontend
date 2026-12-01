import { PronunciationGateway } from '../../src/application/ports/pronunciation-gateway';
import { Pronunciation } from '../../src/domain/pronunciation';

interface Pending {
  text: string;
  resolve: (p: Pronunciation) => void;
  reject: (e: Error) => void;
}

/** Gateway cujas respostas o teste resolve na ordem que quiser. */
export class DeferredGateway implements PronunciationGateway {
  readonly pending: Pending[] = [];

  lookup(text: string): Promise<Pronunciation> {
    return new Promise((resolve, reject) => this.pending.push({ text, resolve, reject }));
  }
}
