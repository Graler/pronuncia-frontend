import { FormEvent } from 'react';

interface SearchFormProps {
  /** O texto do campo fica com quem usa o formulário, para a correção poder preenchê-lo. */
  text: string;
  onTextChange: (text: string) => void;
  loading: boolean;
  onSearch: (text: string) => void;
  /** Buscas prontas para quem ainda não sabe o que digitar. */
  examples?: string[];
}

export function SearchForm({ text, onTextChange, loading, onSearch, examples = [] }: SearchFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(text);
  }

  function handleExample(example: string) {
    onTextChange(example);
    onSearch(example);
  }

  return (
    <form onSubmit={handleSubmit} className="search">
      <label htmlFor="text" className="search__label">
        Palavra ou frase em inglês
      </label>
      <div className="search__field">
        <svg className="search__icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          id="text"
          className="search__input"
          value={text}
          onChange={event => onTextChange(event.target.value)}
          maxLength={200}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          lang="en"
          placeholder="where are you"
        />
        <button type="submit" className="button button--primary search__button" disabled={loading}>
          {loading ? 'Buscando…' : 'Buscar'}
        </button>
      </div>

      {examples.length > 0 && (
        <div className="search__examples">
          <span className="search__examples-label" id="examples-label">
            Experimente:
          </span>
          <ul className="search__examples-list" aria-labelledby="examples-label">
            {examples.map(example => (
              <li key={example}>
                <button type="button" className="chip" lang="en" onClick={() => handleExample(example)}>
                  {example}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
