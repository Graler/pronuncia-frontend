import { describe, expect, it } from 'vitest';
import { LookupPronunciation } from '../../src/application/use-cases/lookup-pronunciation';
import { PlayPronunciation } from '../../src/application/use-cases/play-pronunciation';
import { LookupError } from '../../src/domain/lookup-error';
import { FakeAudioPlayer } from '../support/fake-audio-player';
import { FakePronunciationGateway } from '../support/fake-pronunciation-gateway';
import { phrasePronunciation, waterPronunciation } from '../support/pronunciation-fixtures';

describe('LookupPronunciation', () => {
  it('limpa os espaços e busca no gateway', async () => {
    const gateway = new FakePronunciationGateway(waterPronunciation);
    expect(await new LookupPronunciation(gateway).execute('  water ')).toBe(waterPronunciation);
    expect(gateway.calls).toEqual(['water']);
  });

  it.each(['', '   '])('recusa %j sem chamar o gateway', async raw => {
    const gateway = new FakePronunciationGateway(waterPronunciation);
    const error = await new LookupPronunciation(gateway).execute(raw).catch(e => e);
    expect(error).toBeInstanceOf(LookupError);
    expect(error).toMatchObject({ kind: 'invalid_text', message: 'Digite uma palavra ou frase em inglês.' });
    expect(gateway.calls).toEqual([]);
  });

  it('propaga o erro do gateway', async () => {
    const gateway = new FakePronunciationGateway();
    gateway.error = new LookupError('not_found', 'Não encontramos essa palavra no dicionário.');
    await expect(new LookupPronunciation(gateway).execute('zzzz')).rejects.toBe(gateway.error);
  });
});

describe('PlayPronunciation', () => {
  it('toca o texto com o mp3 quando existe', async () => {
    const player = new FakeAudioPlayer();
    await new PlayPronunciation(player).execute(waterPronunciation);
    expect(player.requests).toEqual([{ text: 'water', audioUrl: waterPronunciation.audioUrl }]);
  });

  it('toca a frase sem mp3', async () => {
    const player = new FakeAudioPlayer();
    await new PlayPronunciation(player).execute(phrasePronunciation);
    expect(player.requests).toEqual([{ text: 'I love Floripa!', audioUrl: null }]);
  });
});
