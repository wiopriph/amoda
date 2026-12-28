// Длиннее этого Google обрезает title в выдаче, и хвост с городом пропадает
const TITLE_MAX_LENGTH = 70;

const BRAND_SUFFIX = ' | Amoda';

// Чем длиннее название товара, тем меньше добавок: сначала уходит бренд, потом категория
export const buildProductTitle = (productName: string, categoryName?: string | null) => {
  const name = productName.trim();

  if (!name) {
    return 'Amoda';
  }

  const withCategory = categoryName ? `${name} - ${categoryName.trim()} em Luanda` : null;
  const candidates = [
    withCategory && `${withCategory}${BRAND_SUFFIX}`,
    withCategory,
    `${name} em Luanda${BRAND_SUFFIX}`,
  ].filter((candidate): candidate is string => Boolean(candidate));

  return candidates.find(candidate => candidate.length <= TITLE_MAX_LENGTH) || `${name}${BRAND_SUFFIX}`;
};
