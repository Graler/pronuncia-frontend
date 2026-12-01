import { Pronunciation } from '../../domain/pronunciation';
import { AudioPlayer } from '../ports/audio-player';

export class PlayPronunciation {
  constructor(private readonly player: AudioPlayer) {}

  execute(pronunciation: Pronunciation): Promise<void> {
    return this.player.play({ text: pronunciation.text, audioUrl: pronunciation.audioUrl });
  }
}
