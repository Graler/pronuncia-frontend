import { AskTutor } from '../application/use-cases/ask-tutor';
import { ExplainText } from '../application/use-cases/explain-text';
import { LookupPronunciation } from '../application/use-cases/lookup-pronunciation';
import { PlayPronunciation } from '../application/use-cases/play-pronunciation';
import { FallbackAudioPlayer } from '../infrastructure/audio/fallback-audio-player';
import { HtmlAudioPlayer } from '../infrastructure/audio/html-audio-player';
import { SpeechSynthesisPlayer } from '../infrastructure/audio/speech-synthesis-player';
import { HttpExplanationGateway } from '../infrastructure/http/http-explanation-gateway';
import { HttpPronunciationGateway } from '../infrastructure/http/http-pronunciation-gateway';
import { HttpTutorGateway } from '../infrastructure/http/http-tutor-gateway';
import { AppDependencies } from '../presentation/app';

/** Único lugar do front que instancia infraestrutura. */
export function createDependencies(apiUrl: string): AppDependencies {
  const speech = new SpeechSynthesisPlayer(
    'speechSynthesis' in window ? window.speechSynthesis : undefined,
    text => new SpeechSynthesisUtterance(text),
  );
  return {
    lookup: new LookupPronunciation(new HttpPronunciationGateway(apiUrl)),
    play: new PlayPronunciation(new FallbackAudioPlayer(new HtmlAudioPlayer(), speech)),
    explain: new ExplainText(new HttpExplanationGateway(apiUrl)),
    tutor: new AskTutor(new HttpTutorGateway(apiUrl)),
  };
}
