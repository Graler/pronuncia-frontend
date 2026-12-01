/** Mostra, antes da primeira busca, como ler a lousa. O exemplo é texto fixo, não cálculo fonético. */
export function ReadingGuide() {
  return (
    <section className="guide" aria-labelledby="guide-title">
      <h2 id="guide-title" className="guide__title">
        Como ler o resultado
      </h2>
      <dl className="guide__list">
        <div className="guide__item">
          <dt className="guide__sample guide__sample--respelling" aria-hidden="true">
            <span className="syllable" data-stressed="true">
              UÓ
            </span>
            <span className="word__dot">·</span>
            <span className="syllable" data-stressed="false">
              rer
            </span>
          </dt>
          <dd className="guide__text">Leia em voz alta como se fosse português. A sílaba forte fica em amarelo, sobre a barra grossa.</dd>
        </div>
        <div className="guide__item">
          <dt className="guide__sample" aria-hidden="true">
            <span className="legend__symbol">⚑ th</span>
          </dt>
          <dd className="guide__text">Sons que o português não tem. Cada um vem com uma dica de como fazer.</dd>
        </div>
        <div className="guide__item">
          <dt className="guide__sample guide__sample--ipa" aria-hidden="true">
            ˈwɔtɚ
          </dt>
          <dd className="guide__text">O IPA, para quem já conhece o alfabeto fonético.</dd>
        </div>
      </dl>
    </section>
  );
}
