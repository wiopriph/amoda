import { formatPrice } from '~/utils/formatPrice';


// В SEO-полях категории (админка) это место заменяется минимальной ценой её товаров
export const CATEGORY_PRICE_PLACEHOLDER = '{preco}';

const PRICE_PHRASE = /\s*(?:desde|a partir de)\s+\{preco\}/gi;

export const fillCategoryPrice = (template: string, minPrice?: number | null) => {
  if (minPrice && minPrice > 0) {
    return template.replaceAll(CATEGORY_PRICE_PLACEHOLDER, formatPrice(minPrice));
  }

  // Цены нет (в категории пусто): фраза с ценой убирается целиком, а не остаётся "desde"
  return template
    .replace(PRICE_PHRASE, '')
    .replaceAll(CATEGORY_PRICE_PLACEHOLDER, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,:;])/g, '$1')
    .trim();
};

type CategorySeoSource = {
  name: string
  seoTitle?: string | null
  seoDescription?: string | null
  minPrice?: number | null
};

export const buildCategoryTitle = ({ name, seoTitle, minPrice }: CategorySeoSource) =>
  fillCategoryPrice(seoTitle || `${name} em Luanda | Amoda`, minPrice);

export const buildCategoryDescription = ({ name, seoDescription, minPrice }: CategorySeoSource) =>
  fillCategoryPrice(
    seoDescription || `Encontra ${name} na Amoda em Luanda. Escolhe online sem pagar, experimenta primeiro e leva apenas o que gostares.`,
    minPrice,
  );
