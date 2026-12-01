import { describe, expect, it, vi } from 'vitest';
import { AudioUnavailableError } from '../../src/infrastructure/audio/audio-unavailable-error';
import { FallbackAudioPlayer } from '../../src/infrastructure/audio/fallback-audio-player';
import { HtmlAudioPlayer } from '../../src/infrastructure/audio/html-audio-player';
import { SpeechSynthesisLike, SpeechSynthesisPlayer } from '../../src/infrastructure/audio/speech-synthesis-player';
import { FakeAudioPlayer } from '../support/fake-audio-player';

class FakeAudio {
  paused = false;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(
    readonly url: string,
    private readonly playResult: Promise<void> = Promise.resolve(),
  ) {}
  play() {
    return this.playResult;
  }
  pause() {
    this.paused = true;
  }
}

describe('HtmlAudioPlayer', () => {
  const tick = () => new Promise(resolve => setTimeout(resolve, 0));

  function setup(playResult?: Promise<void>) {
    const created: FakeAudio[] = [];
    const player = new HtmlAudioPlayer(url => {
      const audio = new FakeAudio(url, playResult);
      created.push(audio);
      return audio;
    });
    return { player, created };
  }

  it('toca a URL recebida e só termina quando o áudio acaba', async () => {
    const { player, created } = setup();
    let done = false;
    const playing = player.play({ text: 'water', audioUrl: 'https://x/water-us.mp3' }).then(() => (done = true));
    await tick();
    expect(created.map(a => a.url)).toEqual(['https://x/water-us.mp3']);
    expect(done).toBe(false);
    created[0].onended?.();
    await playing;
    expect(done).toBe(true);
  });

  it('para o áudio anterior antes de tocar de novo', async () => {
    const { player, created } = setup();
    void player.play({ text: 'water', audioUrl: 'https://x/a.mp3' });
    void player.play({ text: 'water', audioUrl: 'https://x/a.mp3' });
    await tick();
    expect(created).toHaveLength(2);
    expect(created[0].paused).toBe(true);
    expect(created[1].paused).toBe(false);
  });

  it('rejeita quando o arquivo não carrega', async () => {
    const { player, created } = setup();
    const playing = player.play({ text: 'x', audioUrl: 'https://x/a.mp3' });
    await tick();
    created[0].onerror?.();
    await expect(playing).rejects.toThrow(AudioUnavailableError);
  });

  it('recusa quando não há mp3', async () => {
    await expect(setup().player.play({ text: 'x', audioUrl: null })).rejects.toThrow(AudioUnavailableError);
  });

  it('propaga a falha do navegador ao tocar', async () => {
    const { player } = setup(Promise.reject(new Error('NotAllowedError')));
    await expect(player.play({ text: 'x', audioUrl: 'https://x/a.mp3' })).rejects.toThrow('NotAllowedError');
  });
});

interface FakeUtterance {
  text: string;
  lang: string;
  voice: SpeechSynthesisVoice | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

function fakeSynth(voices: Partial<SpeechSynthesisVoice>[] = []) {
  const calls: string[] = [];
  const spoken: FakeUtterance[] = [];
  const synth: SpeechSynthesisLike = {
    cancel: () => calls.push('cancel'),
    speak: utterance => {
      calls.push('speak');
      spoken.push(utterance as unknown as FakeUtterance);
    },
    getVoices: () => voices as SpeechSynthesisVoice[],
  };
  const createUtterance = (text: string) =>
    ({ text, lang: '', voice: null, onend: null, onerror: null }) as unknown as SpeechSynthesisUtterance;
  return { synth, calls, spoken, createUtterance };
}

describe('SpeechSynthesisPlayer', () => {
  it('cancela a fala anterior e fala em en-US, resolvendo ao terminar', async () => {
    const fake = fakeSynth();
    const playing = new SpeechSynthesisPlayer(fake.synth, fake.createUtterance).play({ text: 'I love Floripa!', audioUrl: null });

    expect(fake.calls).toEqual(['cancel', 'speak']);
    expect(fake.spoken[0]).toMatchObject({ text: 'I love Floripa!', lang: 'en-US', voice: null });
    fake.spoken[0].onend?.();
    await expect(playing).resolves.toBeUndefined();
  });

  it('usa a voz en-US quando o navegador tem', async () => {
    const usVoice = { lang: 'en-US', name: 'US' };
    const fake = fakeSynth([{ lang: 'pt-BR', name: 'BR' }, usVoice]);
    const playing = new SpeechSynthesisPlayer(fake.synth, fake.createUtterance).play({ text: 'x', audioUrl: null });
    expect(fake.spoken[0].voice).toBe(usVoice);
    fake.spoken[0].onend?.();
    await playing;
  });

  it('rejeita quando a fala dá erro', async () => {
    const fake = fakeSynth();
    const playing = new SpeechSynthesisPlayer(fake.synth, fake.createUtterance).play({ text: 'x', audioUrl: null });
    fake.spoken[0].onerror?.();
    await expect(playing).rejects.toThrow(AudioUnavailableError);
  });

  it('termina sozinho se o navegador nunca avisar o fim da fala', async () => {
    vi.useFakeTimers();
    try {
      const fake = fakeSynth();
      const playing = new SpeechSynthesisPlayer(fake.synth, fake.createUtterance, { safetyTimeoutMs: 1000 }).play({
        text: 'x',
        audioUrl: null,
      });
      vi.advanceTimersByTime(1000);
      await expect(playing).resolves.toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it('recusa quando o navegador não tem síntese de voz', async () => {
    const player = new SpeechSynthesisPlayer(undefined, () => ({}) as SpeechSynthesisUtterance);
    await expect(player.play({ text: 'x', audioUrl: null })).rejects.toThrow(AudioUnavailableError);
  });
});

describe('FallbackAudioPlayer', () => {
  const request = { text: 'water', audioUrl: 'https://x/water-us.mp3' };

  it('usa o primário quando há mp3', async () => {
    const primary = new FakeAudioPlayer();
    const fallback = new FakeAudioPlayer();
    await new FallbackAudioPlayer(primary, fallback).play(request);
    expect(primary.requests).toEqual([request]);
    expect(fallback.requests).toEqual([]);
  });

  it('cai para a voz do navegador quando o mp3 falha', async () => {
    const primary = new FakeAudioPlayer();
    primary.error = new Error('falhou');
    const fallback = new FakeAudioPlayer();
    await new FallbackAudioPlayer(primary, fallback).play(request);
    expect(fallback.requests).toEqual([request]);
  });

  it('vai direto para a voz do navegador sem mp3', async () => {
    const primary = new FakeAudioPlayer();
    const fallback = new FakeAudioPlayer();
    await new FallbackAudioPlayer(primary, fallback).play({ text: 'I love Floripa!', audioUrl: null });
    expect(primary.requests).toEqual([]);
    expect(fallback.requests).toHaveLength(1);
  });

  it('lança AudioUnavailableError quando os dois falham', async () => {
    const primary = new FakeAudioPlayer();
    primary.error = new Error('mp3');
    const fallback = new FakeAudioPlayer();
    fallback.error = new Error('voz');
    await expect(new FallbackAudioPlayer(primary, fallback).play(request)).rejects.toThrow(AudioUnavailableError);
  });
});

