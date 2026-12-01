import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ExplanationGateway } from '../../src/application/ports/explanation-gateway';
import { PronunciationGateway } from '../../src/application/ports/pronunciation-gateway';
import { AskTutor } from '../../src/application/use-cases/ask-tutor';
import { ExplainText } from '../../src/application/use-cases/explain-text';
import { LookupPronunciation } from '../../src/application/use-cases/lookup-pronunciation';
import { PlayPronunciation } from '../../src/application/use-cases/play-pronunciation';
import { LookupError } from '../../src/domain/lookup-error';
import { AudioUnavailableError } from '../../src/infrastructure/audio/audio-unavailable-error';
import { App } from '../../src/presentation/app';
import { DeferredGateway } from '../support/deferred-gateway';
import { FakeAudioPlayer } from '../support/fake-audio-player';
import { FakeExplanationGateway } from '../support/fake-explanation-gateway';
import { FakeTutorGateway } from '../support/fake-tutor-gateway';
import { FakePronunciationGateway } from '../support/fake-pronunciation-gateway';
import { phrasePronunciation, waterPronunciation } from '../support/pronunciation-fixtures';

function setup(
  gateway: PronunciationGateway = new FakePronunciationGateway(waterPronunciation),
  player = new FakeAudioPlayer(),
  explanations: ExplanationGateway = new FakeExplanationGateway(),
  tutor = new FakeTutorGateway(),
) {
  render(
    <App
      lookup={new LookupPronunciation(gateway)}
      play={new PlayPronunciation(player)}
      explain={new ExplainText(explanations)}
      tutor={new AskTutor(tutor)}
    />,
  );
  return {
    gateway,
    player,
    tutor,
    user: userEvent.setup(),
    input: screen.getByLabelText('Palavra ou frase em inglês'),
  };
}

describe('App', () => {
  it('começa convidando a digitar, sem resultado nem botão de ouvir', () => {
    setup();
    expect(screen.getByText(/Digite uma palavra ou frase em inglês/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ouvir/ })).not.toBeInTheDocument();
  });

  it('mostra a pronúncia com tônica, IPA, tradução e legenda ao apertar Enter', async () => {
    const { user, input } = setup();
    await user.type(input, 'water{Enter}');

    const stressed = await screen.findByText('UÓ');
    expect(stressed).toHaveAttribute('data-stressed', 'true');
    expect(screen.getByText('rer')).toHaveAttribute('data-stressed', 'false');
    expect(screen.getByText('ˈwɔtɚ')).toBeInTheDocument();
    expect(screen.getByText('água')).toBeInTheDocument();
    expect(screen.getByText(/r americano/)).toBeInTheDocument();
    expect(input).toHaveValue('water');
  });

  it('marca a palavra sem pronúncia e avisa quando a tradução não veio', async () => {
    const { user, input } = setup(new FakePronunciationGateway(phrasePronunciation));
    await user.type(input, 'I love Floripa!{Enter}');

    expect(await screen.findByText('Floripa')).toBeInTheDocument();
    expect(screen.getByText('sem pronúncia')).toBeInTheDocument();
    expect(screen.getByText('Tradução indisponível no momento.')).toBeInTheDocument();
  });

  it('toca o áudio da pronúncia ao clicar em Ouvir', async () => {
    const { user, input, player } = setup();
    await user.type(input, 'water{Enter}');
    await user.click(await screen.findByRole('button', { name: /Ouvir/ }));
    expect(player.requests).toEqual([{ text: 'water', audioUrl: waterPronunciation.audioUrl }]);
  });

  it('avisa quando o navegador não consegue tocar', async () => {
    const player = new FakeAudioPlayer();
    player.error = new AudioUnavailableError();
    const { user, input } = setup(undefined, player);
    await user.type(input, 'water{Enter}');
    await user.click(await screen.findByRole('button', { name: /Ouvir/ }));
    expect(await screen.findByText('Áudio indisponível neste navegador.')).toBeInTheDocument();
  });

  it.each([
    ['not_found', 'Não encontramos essa palavra no dicionário.'],
    ['invalid_text', 'Use apenas letras sem acento, apóstrofo, hífen e pontuação simples.'],
    ['unavailable', 'Não foi possível falar com o servidor. Tente de novo.'],
  ] as const)('mostra a mensagem de erro %s e deixa buscar de novo', async (kind, message) => {
    const gateway = new FakePronunciationGateway();
    gateway.error = new LookupError(kind, message);
    const { user, input } = setup(gateway);
    await user.type(input, 'zzzz{Enter}');

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeEnabled();
  });

  it('mostra que está buscando e desabilita o botão enquanto carrega', async () => {
    const gateway = new DeferredGateway();
    const { user, input } = setup(gateway);
    await user.type(input, 'water{Enter}');

    expect(screen.getByRole('button', { name: 'Buscando…' })).toBeDisabled();
    gateway.pending[0].resolve(waterPronunciation);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Buscar' })).toBeEnabled());
  });

  it('busca um exemplo com um clique e esconde os exemplos depois', async () => {
    const { user, input, gateway } = setup();
    await user.click(screen.getByRole('button', { name: 'water' }));

    expect(await screen.findByText('UÓ')).toBeInTheDocument();
    expect(input).toHaveValue('water');
    expect((gateway as FakePronunciationGateway).calls).toEqual(['water']);
    expect(screen.queryByRole('button', { name: 'think' })).not.toBeInTheDocument();
  });

  it('limita o campo a 200 caracteres', () => {
    const { input } = setup();
    expect(input).toHaveAttribute('maxLength', '200');
  });

  describe('explicação e tira-dúvidas', () => {
    it('mostra a explicação abaixo da pronúncia', async () => {
      const explanations = new FakeExplanationGateway();
      const { user, input } = setup(undefined, undefined, explanations);
      await user.type(input, 'break a leg{Enter}');

      expect(await screen.findByText('desejar sorte antes de uma apresentação')).toBeInTheDocument();
      expect(screen.getByText('quebre uma perna')).toBeInTheDocument();
      expect(screen.getByText('Break a leg tonight!')).toHaveAttribute('lang', 'en');
      expect(screen.getByText('É informal.')).toBeInTheDocument();
      expect(screen.getByText('good luck (boa sorte)')).toBeInTheDocument();
      expect(explanations.calls).toEqual(['break a leg']);
    });

    it('mostra a pronúncia enquanto a explicação ainda carrega', async () => {
      const { user, input } = setup(undefined, undefined, { explain: () => new Promise(() => {}) });
      await user.type(input, 'water{Enter}');

      expect(await screen.findByText('UÓ')).toBeInTheDocument();
      expect(screen.getByText('Preparando a explicação…')).toBeInTheDocument();
    });

    it('sem IA, avisa uma vez só e esconde o chat', async () => {
      const explanations = new FakeExplanationGateway();
      explanations.error = new LookupError('ai_unavailable', 'x');
      const { user, input } = setup(undefined, undefined, explanations);
      await user.type(input, 'water{Enter}');

      expect(await screen.findByText('Explicação e tira-dúvidas indisponíveis no momento.')).toBeInTheDocument();
      expect(screen.queryByLabelText('Sua dúvida')).not.toBeInTheDocument();
      expect(screen.getByText('água')).toBeInTheDocument();
    });

    it('com falha de rede na explicação, mantém o chat', async () => {
      const explanations = new FakeExplanationGateway();
      explanations.error = new LookupError('unavailable', 'x');
      const { user, input } = setup(undefined, undefined, explanations);
      await user.type(input, 'water{Enter}');

      expect(await screen.findByText('Não foi possível carregar a explicação.')).toBeInTheDocument();
      expect(screen.getByLabelText('Sua dúvida')).toBeInTheDocument();
    });

    it('responde uma pergunta sobre o texto buscado e limpa o campo', async () => {
      const { user, input, tutor } = setup(undefined, undefined, undefined, new FakeTutorGateway('É bem comum.'));
      await user.type(input, 'water{Enter}');
      const question = await screen.findByLabelText('Sua dúvida');
      await user.type(question, 'É comum?{Enter}');

      expect(await screen.findByText('É bem comum.')).toBeInTheDocument();
      expect(screen.getByText('É comum?')).toBeInTheDocument();
      expect(question).toHaveValue('');
      expect(tutor.calls[0].text).toBe('water');
    });

    it('envia uma sugestão com um clique', async () => {
      const { user, input, tutor } = setup();
      await user.type(input, 'water{Enter}');
      await user.click(await screen.findByRole('button', { name: 'Me dê mais exemplos' }));

      expect(await screen.findByText('É informal.', { selector: '.chat__text' })).toBeInTheDocument();
      expect(tutor.calls[0].messages).toEqual([{ role: 'user', content: 'Me dê mais exemplos' }]);
    });

    it('devolve a pergunta ao campo quando o envio falha', async () => {
      const tutor = new FakeTutorGateway();
      tutor.error = new LookupError('unavailable', 'Não foi possível falar com o servidor. Tente de novo.');
      const { user, input } = setup(undefined, undefined, undefined, tutor);
      await user.type(input, 'water{Enter}');
      const question = await screen.findByLabelText('Sua dúvida');
      await user.type(question, 'É comum?{Enter}');

      expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível falar com o servidor.');
      expect(question).toHaveValue('É comum?');
    });

    it('começa uma conversa nova a cada busca', async () => {
      const { user, input } = setup();
      await user.type(input, 'water{Enter}');
      await user.type(await screen.findByLabelText('Sua dúvida'), 'É comum?{Enter}');
      await screen.findByText('É comum?');

      await user.click(screen.getByRole('button', { name: 'Buscar' }));
      await screen.findByLabelText('Sua dúvida');
      expect(screen.queryByText('É comum?')).not.toBeInTheDocument();
    });
  });
});
