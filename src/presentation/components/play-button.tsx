interface PlayButtonProps {
  playing: boolean;
  onPlay: () => void;
}

export function PlayButton({ playing, onPlay }: PlayButtonProps) {
  return (
    <button type="button" className="play" onClick={onPlay} disabled={playing} data-playing={playing}>
      <span className="play__disc" aria-hidden="true">
        <svg className="play__icon" viewBox="0 0 24 24">
          <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
          <path
            d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="play__label">{playing ? 'Tocando…' : 'Ouvir'}</span>
    </button>
  );
}
