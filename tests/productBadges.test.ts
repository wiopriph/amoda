import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getProductBadgeLabel,
  normalizeManualProductBadges,
  normalizeProductBadges,
  withAutoBadges,
} from '~/utils/productBadges';


describe('бейджи товара', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-14T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('оставляет только известные бейджи в порядке показа', () => {
    expect(normalizeProductBadges(['hot', 'unknown', 'novo', 5])).toEqual(['novo', 'hot']);
    expect(normalizeProductBadges('hot')).toEqual([]);
  });

  it('не даёт сохранить "novo" вручную', () => {
    expect(normalizeManualProductBadges(['novo', 'sale'])).toEqual(['sale']);
  });

  it('ставит "novo" по возрасту товара, а не по данным из базы', () => {
    expect(withAutoBadges(['hot'], '2026-12-10T00:00:00Z')).toEqual(['novo', 'hot']);
    expect(withAutoBadges(['novo', 'hot'], '2026-10-01T00:00:00Z')).toEqual(['hot']);
    expect(withAutoBadges(['sale'], null)).toEqual(['sale']);
  });

  it('подписывает неизвестный бейдж как есть', () => {
    expect(getProductBadgeLabel('sale')).toBe('SALE');
    expect(getProductBadgeLabel('promo')).toBe('PROMO');
  });
});
