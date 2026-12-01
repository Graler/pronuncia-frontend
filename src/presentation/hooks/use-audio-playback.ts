import { useCallback, useState } from 'react';
import { PlayPronunciation } from '../../application/use-cases/play-pronunciation';
import { Pronunciation } from '../../domain/pronunciation';

const UNAVAILABLE_MESSAGE = 'Áudio indisponível neste navegador.';

export function useAudioPlayback(play: PlayPronunciation) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playAudio = useCallback(
    async (pronunciation: Pronunciation) => {
      setError(null);
      setPlaying(true);
      try {
        await play.execute(pronunciation);
      } catch {
        setError(UNAVAILABLE_MESSAGE);
      } finally {
        setPlaying(false);
      }
    },
    [play],
  );

  const reset = useCallback(() => setError(null), []);

  return { playing, error, playAudio, reset };
}
