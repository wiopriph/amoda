import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PRODUCTS_PER_PAGE, RECOMMENDED_PRODUCTS_COUNT, SHOWCASE_PRODUCTS_COUNT } from '~/constants/catalog';


const gridSource = readFileSync(join(import.meta.dirname, '..', 'app', 'components', 'CatalogGrid.vue'), 'utf8');

describe('сетка каталога', () => {
  it('колонок бывает только 2 и 4', () => {
    const columnCounts = [...gridSource.matchAll(/\bgrid-cols-(\d+)\b/g)].map(match => Number(match[1]));

    expect([...new Set(columnCounts)].sort()).toEqual([2, 4]);
  });

  it('количества товаров заполняют последний ряд', () => {
    for (const productCount of [PRODUCTS_PER_PAGE, SHOWCASE_PRODUCTS_COUNT, RECOMMENDED_PRODUCTS_COUNT]) {
      expect(productCount % 8).toBe(0);
    }
  });
});
