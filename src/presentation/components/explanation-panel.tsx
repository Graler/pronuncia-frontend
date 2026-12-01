import { Explanation } from '../../domain/explanation';
import { ExplanationState } from '../hooks/use-explanation';

export function ExplanationPanel({ state }: { state: ExplanationState }) {
  return (
    <section className="explanation" aria-label="Explicação" aria-live="polite">
      <h2 className="section__title">Entenda</h2>
      {state.status === 'loading' && (
        <p className="muted loading-line" role="status">
          Preparando a explicação…
        </p>
      )}
      {state.status === 'error' && <p className="muted">Não foi possível carregar a explicação.</p>}
      {state.status === 'success' && <ExplanationContent explanation={state.explanation} />}
    </section>
  );
}

function ExplanationContent({ explanation }: { explanation: Explanation }) {
  const { translation, literalTranslation, isExpression, meanings, usageNotes, relatedExpressions } = explanation;
  const showLiteral = literalTranslation !== null && literalTranslation.toLowerCase() !== translation.toLowerCase();

  return (
    <>
      <p className="explanation__summary">
        <strong>{translation}</strong>
        {isExpression && <span className="tag">expressão</span>}
      </p>
      {showLiteral && (
        <p className="explanation__literal">
          <span className="muted">Ao pé da letra: </span>
          <span>{literalTranslation}</span>
        </p>
      )}

      {meanings.length > 0 && (
        <ol className="explanation__meanings">
          {meanings.map((meaning, index) => (
            <li key={index} className="meaning">
              <span className="tag">{meaning.partOfSpeech}</span>
              <p className="meaning__text">{meaning.meaning}</p>
              <blockquote className="meaning__example">
                <p className="meaning__example-en" lang="en">
                  {meaning.example}
                </p>
                <p className="meaning__example-pt">{meaning.exampleTranslation}</p>
              </blockquote>
            </li>
          ))}
        </ol>
      )}

      <ExplanationList title="Dicas de uso" items={usageNotes} />
      <ExplanationList title="Veja também" items={relatedExpressions} />
    </>
  );
}

function ExplanationList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;

  return (
    <>
      <h3 className="explanation__subtitle">{title}</h3>
      <ul className="explanation__list">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </>
  );
}
