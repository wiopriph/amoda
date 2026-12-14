import { describe, expect, it } from 'vitest';
import { pickHeroLook } from '../app/utils/homeHero';
import type { CatalogProductCard } from '../shared/types/catalog';


const card = (overrides: Partial<CatalogProductCard>) => ({
  id: 1,
  slug: 'card',
  title: 'Card',
  price: 1000,
  image: 'card.webp',
  ...overrides,
}) as CatalogProductCard;

const item = (overrides = {}) => ({
  product: {
    slug: 'hero',
    title: 'Hero',
    active: true,
    variants: [{ price: 30000, images: [{ url: 'hero.webp' }] }],
    ...overrides,
  },
});

describe('pickHeroLook', () => {
  it('берёт выбранный товар', () => {
    expect(pickHeroLook(item(), [card({})])).toEqual({ slug: 'hero', title: 'Hero', price: 30000, image: 'hero.webp' });
  });

  it('берёт первый вариант с фото', () => {
    const look = pickHeroLook(item({ variants: [{ price: 1, images: [] }, { price: 2, images: [{ url: 'second.webp' }] }] }), []);

    expect(look).toMatchObject({ price: 2, image: 'second.webp' });
  });

  it('снятый с продажи товар заменяет запасным', () => {
    expect(pickHeroLook(item({ active: false }), [card({})])?.slug).toBe('card');
  });

  it('без ответа берёт первый запасной с фото', () => {
    expect(pickHeroLook(null, [card({ slug: 'no-photo', image: null as any }), card({ slug: 'with-photo' })])?.slug).toBe('with-photo');
  });

  it('без фото нигде кадра нет', () => {
    expect(pickHeroLook(null, [])).toBeNull();
  });
});
