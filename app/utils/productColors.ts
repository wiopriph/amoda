export const CARD_COLORS_LIMIT = 4;

type VariantWithColor = {
  color: string | null
};

// Порядок вариантов сохраняется: первый цвет - тот, что на фото карточки
export const collectVariantColors = (variants: VariantWithColor[]): string[] => {
  const colors = variants
    .map(variant => variant.color?.trim())
    .filter((color): color is string => Boolean(color));

  return [...new Set(colors)];
};

export const splitCardColors = (colors: string[] | null | undefined, limit = CARD_COLORS_LIMIT) => {
  const uniqueColors = [...new Set(colors ?? [])];

  // Один цвет - не выбор, точки на карточке не нужны
  if (uniqueColors.length < 2) {
    return { visible: [], hiddenCount: 0 };
  }

  return {
    visible: uniqueColors.slice(0, limit),
    hiddenCount: Math.max(0, uniqueColors.length - limit),
  };
};
