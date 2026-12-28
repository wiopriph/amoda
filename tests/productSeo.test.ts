import { describe, expect, it } from 'vitest';
import { buildProductTitle } from '~/utils/productSeo';


describe('title карточки товара', () => {
  it('добавляет категорию, город и бренд', () => {
    expect(buildProductTitle('Vestido Mireli', 'Vestidos Longos')).toBe('Vestido Mireli - Vestidos Longos em Luanda | Amoda');
  });

  it('у длинного названия сначала убирает бренд, потом категорию', () => {
    expect(buildProductTitle('Vestido Longo Jacquard com Gola Quadrada', 'Vestidos Longos'))
      .toBe('Vestido Longo Jacquard com Gola Quadrada - Vestidos Longos em Luanda');

    expect(buildProductTitle('Conjunto Camisola Preta Transparente e Robe Floral', 'Roupa Íntima'))
      .toBe('Conjunto Camisola Preta Transparente e Robe Floral em Luanda | Amoda');
  });

  it('без категории оставляет город и бренд', () => {
    expect(buildProductTitle('Vestido Mireli', null)).toBe('Vestido Mireli em Luanda | Amoda');
  });

  it('очень длинное название идёт только с брендом', () => {
    const longName = 'Conjunto Feminino Plissado com Manga Morcego e Saia Assimétrica de Cintura Alta';

    expect(buildProductTitle(longName, 'Conjunto Feminino')).toBe(`${longName} | Amoda`);
  });

  it('пустое название не даёт висящих разделителей', () => {
    expect(buildProductTitle('  ', 'Vestidos')).toBe('Amoda');
  });
});
