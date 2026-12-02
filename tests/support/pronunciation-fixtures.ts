import { Pronunciation } from '../../src/domain/pronunciation';

export const waterPronunciation: Pronunciation = {
  text: 'water',
  respelling: 'UÓ-rer',
  words: [
    {
      word: 'water',
      found: true,
      respelling: 'UÓ-rer',
      syllables: [
        { text: 'UÓ', stressed: true },
        { text: 'rer', stressed: false },
      ],
      ipa: 'ˈwɔtɚ',
    },
  ],
  specialSounds: [{ symbol: 'r', hint: 'r americano: ponta da língua curvada, sem tocar o céu da boca' }],
  suggestion: null,
  translation: 'água',
  audioUrl: 'https://api.dictionaryapi.dev/media/pronunciations/en/water-us.mp3',
};

export const phrasePronunciation: Pronunciation = {
  text: 'I love Floripa!',
  respelling: 'ÁI LÂV Floripa',
  words: [
    { word: 'I', found: true, respelling: 'ÁI', syllables: [{ text: 'ÁI', stressed: true }], ipa: 'aɪ' },
    { word: 'love', found: true, respelling: 'LÂV', syllables: [{ text: 'LÂV', stressed: true }], ipa: 'lʌv' },
    { word: 'Floripa', found: false },
  ],
  specialSounds: [],
  suggestion: null,
  translation: null,
  audioUrl: null,
};
