export type StockSize = {
  id: number
  size: string
  stock?: number | string | null
};

export type SizeOption = {
  id: number
  label: string
  stock: number
  hasStockInfo: boolean
  isOutOfStock: boolean
  isLowStock: boolean
  inCartQty: number
};

export const LOW_STOCK_LIMIT = 2;

// stock === null: остатки по размеру не ведутся, считаем его доступным
const hasStockInfo = (size: StockSize) => size.stock !== null && size.stock !== undefined;

export const isSizeOutOfStock = (size: StockSize) => hasStockInfo(size) && Number(size.stock) <= 0;

export const isVariantOutOfStock = (sizes: StockSize[] | null | undefined) =>
  Boolean(sizes?.length) && sizes!.every(isSizeOutOfStock);

export const pickFirstAvailableSizeId = (sizes: StockSize[] | null | undefined): number | null =>
  sizes?.find(size => !isSizeOutOfStock(size))?.id ?? null;

export const buildSizeOptions = (
  sizes: StockSize[] | null | undefined,
  getInCartQty: (sizeId: number) => number,
): SizeOption[] =>
  (sizes ?? []).map((size) => {
    const stock = Number(size.stock ?? 0);
    const isTracked = hasStockInfo(size);

    return {
      id: size.id,
      label: size.size,
      stock,
      hasStockInfo: isTracked,
      isOutOfStock: isSizeOutOfStock(size),
      isLowStock: isTracked && stock > 0 && stock <= LOW_STOCK_LIMIT,
      inCartQty: getInCartQty(size.id),
    };
  });

export const lowStockText = (stock: number) => (stock === 1 ? 'Só resta 1' : `Só restam ${stock}`);
