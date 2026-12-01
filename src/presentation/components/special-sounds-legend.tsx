import { SpecialSound } from '../../domain/pronunciation';

export function SpecialSoundsLegend({ sounds }: { sounds: SpecialSound[] }) {
  if (sounds.length === 0) return null;

  return (
    <section className="legend" aria-label="Sons que não existem em português">
      <h2 className="legend__title">Sons que não existem em português</h2>
      <dl className="legend__list">
        {sounds.map(sound => (
          <div key={sound.symbol} className="legend__item">
            <dt className="legend__symbol">
              <span aria-hidden="true">⚑ </span>
              {sound.symbol}
            </dt>
            <dd className="legend__hint">{sound.hint}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
