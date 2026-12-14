import { describe, expect, it } from 'vitest';
import {
  buildSizeOptions,
  isSizeOutOfStock,
  isVariantOutOfStock,
  lowStockText,
  pickFirstAvailableSizeId,
} from '~/utils/productStock';


const noCart = () => 0;

describe('остатки на странице товара', () => {
  it('размер без учёта остатков считается доступным', () => {
    expect(isSizeOutOfStock({ id: 1, size: 'M', stock: null })).toBe(false);
    expect(isSizeOutOfStock({ id: 1, size: 'M' })).toBe(false);
    expect(isSizeOutOfStock({ id: 1, size: 'M', stock: 0 })).toBe(true);
    expect(isSizeOutOfStock({ id: 1, size: 'M', stock: '0' })).toBe(true);
    expect(isSizeOutOfStock({ id: 1, size: 'M', stock: 3 })).toBe(false);
  });

  it('цвет закончился, только когда закончились все его размеры', () => {
    expect(isVariantOutOfStock([{ id: 1, size: 'S', stock: 0 }, { id: 2, size: 'M', stock: 0 }])).toBe(true);
    expect(isVariantOutOfStock([{ id: 1, size: 'S', stock: 0 }, { id: 2, size: 'M', stock: null }])).toBe(false);
    expect(isVariantOutOfStock([])).toBe(false);
    expect(isVariantOutOfStock(null)).toBe(false);
  });

  it('по умолчанию выбирает первый размер в наличии', () => {
    const sizes = [{ id: 1, size: 'S', stock: 0 }, { id: 2, size: 'M', stock: 1 }, { id: 3, size: 'L', stock: 5 }];

    expect(pickFirstAvailableSizeId(sizes)).toBe(2);
    expect(pickFirstAvailableSizeId([{ id: 1, size: 'S', stock: 0 }])).toBeNull();
    expect(pickFirstAvailableSizeId(undefined)).toBeNull();
  });

  it('помечает последние штуки и количество в корзине', () => {
    const sizes = [
      { id: 1, size: 'S', stock: 0 },
      { id: 2, size: 'M', stock: 2 },
      { id: 3, size: 'L', stock: 3 },
      { id: 4, size: 'XL', stock: null },
    ];
    const options = buildSizeOptions(sizes, sizeId => (sizeId === 2 ? 1 : 0));

    expect(options.map(option => option.isOutOfStock)).toEqual([true, false, false, false]);
    expect(options.map(option => option.isLowStock)).toEqual([false, true, false, false]);
    expect(options.map(option => option.hasStockInfo)).toEqual([true, true, true, false]);
    expect(options.map(option => option.inCartQty)).toEqual([0, 1, 0, 0]);
    expect(options[1]).toMatchObject({ id: 2, label: 'M', stock: 2 });
    expect(buildSizeOptions(null, noCart)).toEqual([]);
  });

  it('склоняет подпись последних штук', () => {
    expect(lowStockText(1)).toBe('Só resta 1');
    expect(lowStockText(2)).toBe('Só restam 2');
  });
});
