import { describe, expect, it } from 'vitest';
import { collectVariantColors, splitCardColors } from '~/utils/productColors';


describe('цвета на карточке товара', () => {
  it('собирает цвета вариантов без повторов и пустых, в порядке вариантов', () => {
    const variants = [{ color: 'preto' }, { color: null }, { color: ' vinho ' }, { color: 'preto' }, { color: '' }];

    expect(collectVariantColors(variants)).toEqual(['preto', 'vinho']);
    expect(collectVariantColors([])).toEqual([]);
  });

  it('не показывает точки, когда цвет один или цветов нет', () => {
    expect(splitCardColors(['preto'])).toEqual({ visible: [], hiddenCount: 0 });
    expect(splitCardColors(['preto', 'preto'])).toEqual({ visible: [], hiddenCount: 0 });
    expect(splitCardColors(undefined)).toEqual({ visible: [], hiddenCount: 0 });
    expect(splitCardColors(null)).toEqual({ visible: [], hiddenCount: 0 });
  });

  it('показывает все цвета, пока они помещаются', () => {
    expect(splitCardColors(['preto', 'vinho', 'bege'])).toEqual({ visible: ['preto', 'vinho', 'bege'], hiddenCount: 0 });
  });

  it('лишние цвета сворачивает в счётчик', () => {
    const colors = ['preto', 'vinho', 'bege', 'rosa', 'azul', 'verde'];

    expect(splitCardColors(colors)).toEqual({ visible: ['preto', 'vinho', 'bege', 'rosa'], hiddenCount: 2 });
    expect(splitCardColors(colors, 2)).toEqual({ visible: ['preto', 'vinho'], hiddenCount: 4 });
  });
});
