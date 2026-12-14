import type { CatalogProductCard } from '#shared/types/catalog';


export type HeroLook = {
  slug: string
  title: string
  price: number
  image: string
};

type HeroItemResponse = {
  product?: {
    slug?: string
    title?: string
    active?: boolean
    variants?: { price?: number | null; images?: { url?: string | null }[] }[]
  } | null
} | null;

// Кадр hero: выбранный товар, а если он снят с продажи или без фото - первый из запасных с фото
export const pickHeroLook = (itemResponse: HeroItemResponse, fallbackCards: CatalogProductCard[]): HeroLook | null => {
  const product = itemResponse?.product;
  const variant = product?.variants?.find(candidate => candidate.images?.[0]?.url);
  const image = variant?.images?.[0]?.url;

  if (product?.slug && product.active !== false && image) {
    return {
      slug: product.slug,
      title: product.title || '',
      price: Number(variant?.price) || 0,
      image,
    };
  }

  const card = fallbackCards.find(candidate => candidate.image);

  return card?.image ?
    { slug: card.slug, title: card.title, price: card.price, image: card.image } :
    null;
};
