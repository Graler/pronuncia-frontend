import { describe, expect, it } from 'vitest';
import { AskTutor } from '../../src/application/use-cases/ask-tutor';
import { ExplainText } from '../../src/application/use-cases/explain-text';
import { ChatMessage } from '../../src/domain/chat-message';
import { LookupError } from '../../src/domain/lookup-error';
import { breakALeg } from '../support/ai-fixtures';
import { FakeExplanationGateway } from '../support/fake-explanation-gateway';
import { FakeTutorGateway } from '../support/fake-tutor-gateway';

describe('ExplainText', () => {
  it('pede a explicação sem os espaços das pontas', async () => {
    const gateway = new FakeExplanationGateway();
    expect(await new ExplainText(gateway).execute('  break a leg ')).toEqual(breakALeg);
    expect(gateway.calls).toEqual(['break a leg']);
  });

  it('não chama o servidor sem texto', async () => {
    const gateway = new FakeExplanationGateway();
    await expect(new ExplainText(gateway).execute('  ')).rejects.toThrow(LookupError);
    expect(gateway.calls).toEqual([]);
  });
});

describe('AskTutor', () => {
  const history = (pairs: number): ChatMessage[] =>
    Array.from({ length: pairs }, (_, index) => [
      { role: 'user' as const, content: `pergunta ${index}` },
      { role: 'assistant' as const, content: `resposta ${index}` },
    ]).flat();

  it('manda o histórico com a nova pergunta e devolve as duas mensagens novas', async () => {
    const gateway = new FakeTutorGateway('Sim.');
    const added = await new AskTutor(gateway).execute('run', history(1), '  É formal?  ');

    expect(gateway.calls[0]).toEqual({
      text: 'run',
      messages: [...history(1), { role: 'user', content: 'É formal?' }],
    });
    expect(added).toEqual([
      { role: 'user', content: 'É formal?' },
      { role: 'assistant', content: 'Sim.' },
    ]);
  });

  it('descarta as trocas mais antigas para caber no limite do servidor', async () => {
    const gateway = new FakeTutorGateway();
    await new AskTutor(gateway).execute('run', history(12), 'e agora?');

    const { messages } = gateway.calls[0];
    expect(messages).toHaveLength(19);
    expect(messages[0]).toEqual({ role: 'user', content: 'pergunta 3' });
    expect(messages.at(-1)).toEqual({ role: 'user', content: 'e agora?' });
  });

  it('não chama o servidor sem pergunta', async () => {
    const gateway = new FakeTutorGateway();
    await expect(new AskTutor(gateway).execute('run', [], '   ')).rejects.toThrow(LookupError);
    expect(gateway.calls).toEqual([]);
  });
});
