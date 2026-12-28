import { describe, expect, it } from 'vitest';
import { buildCategoryDescription, buildCategoryTitle, fillCategoryPrice } from '~/utils/categorySeo';


// Intl ставит между разрядами неразрывный пробел, для сравнения он не важен
const normalizeSpaces = (text: string) => text.replace(/\s/g, ' ');

describe('SEO-тексты категории', () => {
  it('подставляет минимальную цену вместо {preco}', () => {
    expect(normalizeSpaces(fillCategoryPrice('Vestidos desde {preco} - Entrega em Luanda | Amoda', 10000)))
      .toBe('Vestidos desde 10 000 kz - Entrega em Luanda | Amoda');
  });

  it('без цены убирает фразу с ценой целиком', () => {
    expect(fillCategoryPrice('Vestidos desde {preco} - Entrega em Luanda | Amoda', 0))
      .toBe('Vestidos - Entrega em Luanda | Amoda');

    expect(fillCategoryPrice('Vestidos em Luanda a partir de {preco}. Experimenta antes de pagar.', null))
      .toBe('Vestidos em Luanda. Experimenta antes de pagar.');

    expect(fillCategoryPrice('Preço: {preco}', undefined)).toBe('Preço:');
  });

  it('текст без {preco} не меняет', () => {
    expect(fillCategoryPrice('Vestidos Femininos em Luanda | Amoda', 10000)).toBe('Vestidos Femininos em Luanda | Amoda');
  });

  it('title из админки важнее шаблона', () => {
    expect(buildCategoryTitle({ name: 'Roupa Íntima', seoTitle: 'Lingerie desde {preco} | Amoda', minPrice: 8000 }))
      .toMatch(/^Lingerie desde 8.?000 kz \| Amoda$/);

    expect(buildCategoryTitle({ name: 'Blusas', seoTitle: null, minPrice: 6000 })).toBe('Blusas em Luanda | Amoda');
  });

  it('описание из админки важнее шаблона', () => {
    expect(buildCategoryDescription({ name: 'Blusas', seoDescription: 'Blusas desde {preco}.', minPrice: 6000 }))
      .toMatch(/^Blusas desde 6.?000 kz\.$/);

    expect(buildCategoryDescription({ name: 'Blusas', seoDescription: '', minPrice: 0 }))
      .toBe('Encontra Blusas na Amoda em Luanda. Escolhe online sem pagar, experimenta primeiro e leva apenas o que gostares.');
  });
});
