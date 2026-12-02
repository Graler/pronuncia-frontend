import { diffWords } from '../../domain/correction';

interface CorrectionBannerProps {
  typed: string;
  correction: string;
  onApply: (correction: string) => void;
}

/** Mostra a forma certa do que foi digitado e espera o clique: nada é trocado sozinho. */
export function CorrectionBanner({ typed, correction, onApply }: CorrectionBannerProps) {
  return (
    <section className="correction" aria-label="Forma correta">
      <p className="correction__text" lang="en">
        <span className="muted">Forma correta: </span>
        {diffWords(typed, correction).map((word, index) => (
          <span key={index}>
            {index > 0 && ' '}
            {word.changed ? <mark>{word.text}</mark> : word.text}
          </span>
        ))}
      </p>
      <p className="correction__typed muted">Você digitou: {typed}</p>
      <button type="button" className="button button--primary" onClick={() => onApply(correction)}>
        Buscar a forma correta
      </button>
    </section>
  );
}
