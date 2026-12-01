import { AudioPlayer, PlayRequest } from '../../src/application/ports/audio-player';

export class FakeAudioPlayer implements AudioPlayer {
  readonly requests: PlayRequest[] = [];
  error?: Error;

  async play(request: PlayRequest): Promise<void> {
    this.requests.push(request);
    if (this.error) throw this.error;
  }
}
