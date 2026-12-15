import { describe, expect, it } from 'vitest';
import { OG_TEXT_WIDTH, fitOgTitle, pickOgPhotoUrl } from '~/utils/ogCard';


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

  it('очень длинное название обрезается на трёх строках с многоточием', () => {
    const layout = fitOgTitle('Vestido Longo Estampado com Decote Halter e Costas Abertas para Festas de Casamento em Luanda', measureText);

    expect(layout.fontSize).toBe(54);
    expect(layout.lines).toHaveLength(3);
    expect(layout.lines[2]!.endsWith('…')).toBe(true);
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
