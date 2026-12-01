import { AskTutor } from '../application/use-cases/ask-tutor';
import { ExplainText } from '../application/use-cases/explain-text';
import { LookupPronunciation } from '../application/use-cases/lookup-pronunciation';
import { PlayPronunciation } from '../application/use-cases/play-pronunciation';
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
  const aiOff = explanation.state.status === 'error' && explanation.state.kind === 'ai_unavailable';

  function handleSearch(text: string) {
    audio.reset();
    chat.reset();
    // Em paralelo: a pronúncia não espera a explicação.
    void search(text);
    void explanation.explain(text);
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
          <p className="notice notice--error" role="alert">
            {state.message}
          </p>
        )}
        {state.status === 'success' && (
          <>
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
