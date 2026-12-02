import { Explanation } from '../../src/domain/explanation';

export const breakALeg: Explanation = {
  translation: 'boa sorte',
  literalTranslation: 'quebre uma perna',
  isExpression: true,
  meanings: [
    {
      partOfSpeech: 'expressão',
      meaning: 'desejar sorte antes de uma apresentação',
      example: 'Break a leg tonight!',
      exampleTranslation: 'Boa sorte hoje à noite!',
    },
  ],
  usageNotes: ['É informal.'],
  relatedExpressions: ['good luck (boa sorte)'],
  correction: null,
};
