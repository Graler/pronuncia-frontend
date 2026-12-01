import { Pronunciation } from '../../domain/pronunciation';
import { PlayButton } from './play-button';
import { SpecialSoundsLegend } from './special-sounds-legend';
import { WordCard } from './word-card';

interface PronunciationResultProps {
  pronunciation: Pronunciation;
  playing: boolean;
  audioError: string | null;
  onPlay: () => void;
}

/** Só define o tamanho da letra: frases longas ficam menores. */
function lengthOf(text: string): 'short' | 'medium' | 'long' {
  if (text.length > 28) return 'long';
  if (text.length > 12) return 'medium';
  return 'short';
}

export function PronunciationResult({ pronunciation, playing, audioError, onPlay }: PronunciationResultProps) {
  return (
    <article className="stage" aria-label="Pronúncia" aria-live="polite" data-length={lengthOf(pronunciation.respelling)}>
      <div className="stage__main">
        <div className="stage__words">
          {pronunciation.words.map((word, index) => (
            <WordCard key={`${word.word}-${index}`} word={word} />
          ))}
        </div>

        <div className="stage__actions">
          <PlayButton playing={playing} onPlay={onPlay} />
          {audioError && (
            <p className="stage__audio-error" role="status">
              {audioError}
            </p>
          )}
        </div>
      </div>

      <div className="stage__footer">
        <p className="stage__translation">
          {pronunciation.translation === null ? (
            <span className="stage__muted">Tradução indisponível no momento.</span>
          ) : (
            <>
              <span className="stage__muted">Tradução: </span>
              <span lang="pt-BR">{pronunciation.translation}</span>
            </>
          )}
        </p>

        <SpecialSoundsLegend sounds={pronunciation.specialSounds} />
      </div>
    </article>
  );
}
