import { describe, expect, it } from 'vitest';
import { hasInternalHistory, pickBackFallback } from '~/utils/productBack';


const home = { to: { name: 'index', params: {} } };
const dresses = { to: { name: 'category-slug', params: { slug: 'vestidos' } } };
const longDresses = { to: { name: 'category-slug', params: { slug: 'vestidos-longos' } } };
const product = { to: { name: 'product-slug', params: { slug: 'vestido' } } };

describe('кнопка "назад" на товаре', () => {
  it('без истории ведёт в категорию товара', () => {
    expect(pickBackFallback([home, dresses, longDresses, product])).toEqual(longDresses.to);
  });

  it('товар без категории ведёт в каталог, а не на главную', () => {
    expect(pickBackFallback([home, product])).toEqual({ name: 'products' });
    expect(pickBackFallback([product])).toEqual({ name: 'products' });
    expect(pickBackFallback([])).toEqual({ name: 'products' });
  });

  it('историю внутри сайта узнаёт по history.state.back', () => {
    expect(hasInternalHistory({ back: '/category/vestidos' })).toBe(true);
    expect(hasInternalHistory({ back: null })).toBe(false);
    expect(hasInternalHistory(null)).toBe(false);
    expect(hasInternalHistory(undefined)).toBe(false);
  });
});
