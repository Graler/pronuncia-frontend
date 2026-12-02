import { useState } from 'react';
import { AskTutor } from '../application/use-cases/ask-tutor';
import { ExplainText } from '../application/use-cases/explain-text';
import { LookupPronunciation } from '../application/use-cases/lookup-pronunciation';
import { PlayPronunciation } from '../application/use-cases/play-pronunciation';
import { chooseCorrection } from '../domain/correction';
import { CorrectionBanner } from './components/correction-banner';
import { ExplanationPanel } from './components/explanation-panel';
import { PronunciationResult } from './components/pronunciation-result';
import { ReadingGuide } from './components/reading-guide';
import { SearchForm } from './components/search-form';
import { TutorChat } from './components/tutor-chat';
import { useAudioPlayback } from './hooks/use-audio-playback';
import { useExplanation } from './hooks/use-explanation';
import { usePronunciationLookup } from './hooks/use-pronunciation-lookup';
import { useTutorChat } from './hooks/use-tutor-chat';

const EXAMPLES = ['water', 'think', 'where are you', 'break a leg'];

export interface AppDependencies {
  lookup: LookupPronunciation;
  play: PlayPronunciation;
  explain: ExplainText;
  tutor: AskTutor;
}

export function App({ lookup, play, explain, tutor }: AppDependencies) {
  const { state, search } = usePronunciationLookup(lookup);
  const audio = useAudioPlayback(play);
  const explanation = useExplanation(explain);
  const chat = useTutorChat(tutor);
  const [text, setText] = useState('');
  // O que foi buscado de fato (sem espaços nas pontas): é o que a correção compara com a forma certa.
  const [searched, setSearched] = useState('');
  const aiOff = explanation.state.status === 'error' && explanation.state.kind === 'ai_unavailable';

  // Explicação pronta vale (inclusive "sem correção", porque o Claude vê o contexto); senão, o dicionário.
  const dictionarySuggestion =
    state.status === 'success'
      ? state.pronunciation.suggestion
      : state.status === 'error' && state.kind === 'not_found'
        ? state.suggestion
        : null;
  const correction = chooseCorrection(
    dictionarySuggestion,
    explanation.state.status === 'success' ? explanation.state.explanation.correction : undefined,
  );
  const correctionBanner = correction && (
    <CorrectionBanner typed={searched} correction={correction} onApply={applyCorrection} />
  );

  function applyCorrection(corrected: string) {
    setText(corrected);
    handleSearch(corrected);
  }

  function handleSearch(query: string) {
    setSearched(query.trim());
    audio.reset();
    chat.reset();
    // Em paralelo: a pronúncia não espera a explicação.
    void search(query);
    void explanation.explain(query);
  }

  return (
    <div className="page">
      <header className="topbar">
        <div className="topbar__inner">
          <div className="brand">
            <h1 className="brand__name">Pronúncia</h1>
            <p className="brand__lede">Inglês americano escrito com letras do português.</p>
          </div>
          <SearchForm
            text={text}
            onTextChange={setText}
            loading={state.status === 'loading'}
            onSearch={handleSearch}
            examples={state.status === 'idle' ? EXAMPLES : []}
          />
        </div>
      </header>

      <main className="content">
        {state.status === 'idle' && (
          <>
            <p className="hint">Digite uma palavra ou frase em inglês e aperte Enter. A sílaba forte aparece em destaque.</p>
            <ReadingGuide />
          </>
        )}
        {state.status === 'loading' && (
          <div className="stage stage--loading" role="status">
            <span className="stage__loading-text">Buscando a pronúncia…</span>
          </div>
        )}
        {state.status === 'error' && (
          <>
            <p className="notice notice--error" role="alert">
              {state.message}
            </p>
            {state.kind === 'not_found' && correctionBanner}
          </>
        )}
        {state.status === 'success' && (
          <>
            {correctionBanner}
            <PronunciationResult
              pronunciation={state.pronunciation}
              playing={audio.playing}
              audioError={audio.error}
              onPlay={() => void audio.playAudio(state.pronunciation)}
            />
            {aiOff ? (
              <p className="notice">Explicação e tira-dúvidas indisponíveis no momento.</p>
            ) : (
              <div className="study">
                <ExplanationPanel state={explanation.state} />
                <TutorChat
                  subject={state.pronunciation.text}
                  messages={chat.messages}
                  pending={chat.pending}
                  error={chat.error}
                  onAsk={question => chat.send(state.pronunciation.text, question)}
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
