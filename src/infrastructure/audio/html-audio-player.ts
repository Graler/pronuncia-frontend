import { AudioPlayer, PlayRequest } from '../../application/ports/audio-player';
import { AudioUnavailableError } from './audio-unavailable-error';

export type PlayableAudio = Pick<HTMLAudioElement, 'play' | 'pause' | 'onended' | 'onerror'>;

/** Toca o mp3 americano do dicionário; um clique novo para o áudio anterior. */
export class HtmlAudioPlayer implements AudioPlayer {
  private current: PlayableAudio | null = null;

  constructor(private readonly createAudio: (url: string) => PlayableAudio = url => new Audio(url)) {}

  async play({ audioUrl }: PlayRequest): Promise<void> {
    if (audioUrl === null) throw new AudioUnavailableError();

    this.current?.pause();
    const audio = this.createAudio(audioUrl);
    this.current = audio;

    // play() resolve quando o som começa; a promessa só termina quando ele acaba.
    const finished = new Promise<void>((resolve, reject) => {
      audio.onended = () => resolve();
      audio.onerror = () => reject(new AudioUnavailableError());
    });
    await audio.play();
    await finished;
  }
}
