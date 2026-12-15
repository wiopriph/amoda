import { describe, expect, it } from 'vitest';
import { OG_TEXT_WIDTH, fitOgTitle, pickCategoryOgPhotos, pickOgPhotoUrl } from '~/utils/ogCard';


// Условная ширина: полкегля на символ, как у среднего серифа
const measureText = (text: string, fontSize: number) => text.length * fontSize * 0.5;

describe('название на карточке для шаринга', () => {
  it('короткое название идёт самым крупным кеглем', () => {
    expect(fitOgTitle('Vestidos Longos', measureText)).toEqual({ fontSize: 84, lines: ['Vestidos', 'Longos'] });
  });

  it('длинное название уменьшает кегль, но остаётся целым', () => {
    const title = 'Vestido Longo Estampado com Decote Halter';
    const layout = fitOgTitle(title, measureText);

    expect(layout.fontSize).toBeLessThan(84);
    expect(layout.lines.length).toBeLessThanOrEqual(3);
    expect(layout.lines.join(' ')).toBe(title);
  });

  it('очень длинное название обрезается на четырёх строках с многоточием', () => {
    const layout = fitOgTitle('Vestido Longo Estampado com Decote Halter e Costas Abertas para Festas de Casamento em Luanda e Arredores', measureText);

    expect(layout.fontSize).toBe(46);
    expect(layout.lines).toHaveLength(4);
    expect(layout.lines[3]!.endsWith('…')).toBe(true);
  });

  it('заголовок статьи блога в 65 знаков помещается целиком', () => {
    const title = 'Vestidos para quem tem mais curvas: como escolher o corte certo';

    expect(fitOgTitle(title, measureText).lines.join(' ')).toBe(title);
  });

  it('ни одна строка не шире текстовой колонки', () => {
    const titles = [
      'Vestido',
      'Macacão Feminino Elegante de Cintura Alta',
      'Conjunto-Feminino-Plissado-Extraordinariamente-Comprido',
      'Calcinha Feminina de Algodão sem Costura e Cintura Média com Renda',
    ];

    for (const title of titles) {
      const layout = fitOgTitle(title, measureText);

      for (const line of layout.lines) {
        expect(measureText(line, layout.fontSize)).toBeLessThanOrEqual(OG_TEXT_WIDTH);
      }
    }
  });
});

describe('фото для карточки', () => {
  it('берёт первое по позиции фото активного варианта', () => {
    expect(pickOgPhotoUrl([
      { active: false, images: [{ url: 'inactive.webp', position: 0 }] },
      { active: true, images: [{ url: 'second.webp', position: 2 }, { url: 'first.webp', position: 1 }] },
    ])).toBe('first.webp');
  });

  it('без активных вариантов берёт любой с фото, без фото возвращает null', () => {
    expect(pickOgPhotoUrl([{ active: false, images: [{ url: 'only.webp' }] }])).toBe('only.webp');
    expect(pickOgPhotoUrl([{ active: true, images: [] }])).toBeNull();
    expect(pickOgPhotoUrl(null)).toBeNull();
  });
});

describe('фото-кандидаты для карточки категории', () => {
  const lingerie = [1, 2, 3, 4].map(number => ({ categoryId: 23, photoUrl: `calcinha-${number}.webp` }));
  const dresses = [1, 2, 3, 4, 5].map(number => ({ categoryId: 4, photoUrl: `vestido-${number}.webp` }));
  const jumpsuits = [{ categoryId: 9, photoUrl: 'macacao-1.webp' }];

  it('у корневой категории кандидаты чередуются по подкатегориям, начиная с самой крупной', () => {
    // Свежее всех бельё: без чередования оно заняло бы все первые места
    expect(pickCategoryOgPhotos([...lingerie, ...dresses, ...jumpsuits], 1, 5)).toEqual([
      'vestido-1.webp',
      'calcinha-1.webp',
      'macacao-1.webp',
      'vestido-2.webp',
      'calcinha-2.webp',
    ]);
  });

  it('товары самой категории идут раньше товаров подкатегорий', () => {
    const own = [{ categoryId: 1, photoUrl: 'proprio.webp' }];

    expect(pickCategoryOgPhotos([...lingerie, ...own], 1, 2)).toEqual(['proprio.webp', 'calcinha-1.webp']);
  });

  it('повторы убираются, пустой список даёт пустой результат', () => {
    expect(pickCategoryOgPhotos([...jumpsuits, ...jumpsuits], 9, 5)).toEqual(['macacao-1.webp']);
    expect(pickCategoryOgPhotos([], 1, 5)).toEqual([]);
  });
});
