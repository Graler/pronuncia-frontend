import { Fragment } from 'react';
import { WordPronunciation } from '../../domain/pronunciation';

export function WordCard({ word }: { word: WordPronunciation }) {
  if (!word.found) {
    return (
      <div className="word word--unknown">
        <span className="word__respelling" lang="en">
          {word.word}
        </span>
        <span className="word__note">sem pronúncia</span>
      </div>
    );
  }

  return (
    <div className="word">
      <span className="word__respelling">
        {word.syllables.map((syllable, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <span className="word__dot" aria-hidden="true">
                ·
              </span>
            )}
            <span className="syllable" data-stressed={String(syllable.stressed)}>
              {syllable.text}
            </span>
          </Fragment>
        ))}
      </span>
      <span className="word__ipa" title={`${word.word} em IPA`}>
        {word.ipa}
      </span>
    </div>
  );
}
