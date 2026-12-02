import { describe, expect, it } from 'vitest';
import { chooseCorrection, diffWords, isSearchable } from '../../src/domain/correction';

describe('diffWords', () => {
  it('marca só a palavra trocada, ignorando maiúscula e pontuação', () => {
    expect(diffWords('he go to school', 'he goes to school').map(word => word.changed)).toEqual([false, true, false, false]);
    expect(diffWords('Water', 'water')).toEqual([{ text: 'water', changed: false }]);
    expect(diffWords('i has a car.', 'I have a car.').filter(word => word.changed).map(word => word.text)).toEqual(['have']);
  });
});

describe('chooseCorrection', () => {
  it('prefere a explicação pronta, inclusive null, e cai no dicionário sem ela', () => {
    expect(chooseCorrection('water', 'waiter')).toBe('waiter');
    expect(chooseCorrection('water', null)).toBeNull();
    expect(chooseCorrection('water', undefined)).toBe('water');
    expect(chooseCorrection(null, undefined)).toBeNull();
  });

  it.each(['café', 'he has 2 cats', 'a'.repeat(201), '   '])('descarta correção que o servidor recusaria: %j', text => {
    expect(chooseCorrection(null, text)).toBeNull();
    expect(isSearchable(text)).toBe(false);
  });

  it('aceita apóstrofo tipográfico e pontuação simples', () => {
    expect(isSearchable('Don’t stop, mother-in-law!')).toBe(true);
  });
});
