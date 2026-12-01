import { AudioPlayer, PlayRequest } from '../../application/ports/audio-player';
import { AudioUnavailableError } from './audio-unavailable-error';

/** Tenta o mp3 e, sem ele ou se falhar, usa a voz do navegador. */
export class FallbackAudioPlayer implements AudioPlayer {
  constructor(
    private readonly primary: AudioPlayer,
    private readonly fallback: AudioPlayer,
  ) {}

  async play(request: PlayRequest): Promise<void> {
    if (request.audioUrl !== null) {
      try {
        await this.primary.play(request);
        return;
      } catch {
        // segue para a voz do navegador
      }
    }
    try {
      await this.fallback.play(request);
    } catch {
      throw new AudioUnavailableError();
    }
  }
}
