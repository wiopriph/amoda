import { describe, expect, it } from 'vitest';
import { cartCountLabel } from '~/utils/cartCountLabel';


describe('cartCountLabel', () => {
  it('склоняет счётчик по числу', () => {
    expect(cartCountLabel(1)).toBe('1 peça na escolha');
    expect(cartCountLabel(2)).toBe('2 peças na escolha');
    expect(cartCountLabel(0)).toBe('0 peças na escolha');
  });
});
