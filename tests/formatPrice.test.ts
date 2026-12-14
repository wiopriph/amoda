import { describe, expect, it } from 'vitest';
import { formatPrice } from '~/utils/formatPrice';


// Intl ставит между разрядами неразрывный пробел, для сравнения он не важен
const normalizeSpaces = (text: string) => text.replace(/\s/g, ' ');

describe('formatPrice', () => {
  it('форматирует сумму с разрядами и валютой', () => {
    expect(normalizeSpaces(formatPrice(17000))).toBe('17 000 kz');
    expect(normalizeSpaces(formatPrice(0))).toBe('0 kz');
  });

  it('возвращает заглушку для пустого и нечислового значения', () => {
    expect(formatPrice(null)).toBe('\u2014');
    expect(formatPrice(undefined, 'n/a')).toBe('n/a');
    expect(formatPrice(Number.NaN)).toBe('\u2014');
  });
});
