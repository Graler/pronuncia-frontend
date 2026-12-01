import { AudioPlayer, PlayRequest } from '../../application/ports/audio-player';
import { AudioUnavailableError } from './audio-unavailable-error';

export type SpeechSynthesisLike = Pick<SpeechSynthesis, 'speak' | 'cancel' | 'getVoices'>;

const LANGUAGE = 'en-US';
// Sem voz instalada (comum no Chrome do Linux), o navegador pode nunca avisar o fim da fala.
const DEFAULT_SAFETY_TIMEOUT_MS = 10_000;

export interface SpeechSynthesisPlayerOptions {
  safetyTimeoutMs?: number;
}

/** Fala o texto com a voz americana do navegador. */
export class SpeechSynthesisPlayer implements AudioPlayer {
  constructor(
    private readonly synth: SpeechSynthesisLike | undefined,
    private readonly createUtterance: (text: string) => SpeechSynthesisUtterance,
    private readonly options: SpeechSynthesisPlayerOptions = {},
  ) {}

  play({ text }: PlayRequest): Promise<void> {
    const synth = this.synth;
    if (!synth) return Promise.reject(new AudioUnavailableError());

    return new Promise((resolve, reject) => {
      const safety = setTimeout(() => resolve(), this.options.safetyTimeoutMs ?? DEFAULT_SAFETY_TIMEOUT_MS);
      const finish = (callback: () => void) => () => {
        clearTimeout(safety);
        callback();
      };
      const utterance = this.createUtterance(text);
      utterance.lang = LANGUAGE;
      // Sem voz en-US instalada, o navegador escolhe uma voz pelo idioma da fala.
      utterance.voice = synth.getVoices().find(voice => voice.lang === LANGUAGE) ?? null;
      utterance.onend = finish(() => resolve());
      utterance.onerror = finish(() => reject(new AudioUnavailableError()));
      // Cliques repetidos não enfileiram falas.
      synth.cancel();
      synth.speak(utterance);
    });
  }
}
