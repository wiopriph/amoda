import { describe, expect, it } from 'vitest';
import { createTextCache } from '../shared/utils/textCache';


describe('createTextCache', () => {
  it('отдаёт сохранённый текст, пока не вышло время', () => {
    let time = 0;

    const cache = createTextCache(1000, () => time);

    cache.set('index', 'texto');
    time = 999;

    expect(cache.get('index')).toBe('texto');
  });

  it('после истечения времени текста нет', () => {
    let time = 0;

    const cache = createTextCache(1000, () => time);

    cache.set('index', 'texto');
    time = 1000;

    expect(cache.get('index')).toBeNull();
  });

  it('разные имена не пересекаются', () => {
    const cache = createTextCache(1000, () => 0);

    cache.set('index', 'curto');
    cache.set('full', 'completo');

    expect(cache.get('index')).toBe('curto');
    expect(cache.get('full')).toBe('completo');
    expect(cache.get('outro')).toBeNull();
  });
});
