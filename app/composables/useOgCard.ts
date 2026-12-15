import { renderOgCard } from '~/utils/ogCardCanvas';


export const OG_CARD_FALLBACK_KICKER = 'Colecção';

type ProductOgCardSource = {
  productId: number
  title: string
  categoryName?: string | null
  photoUrl: string
};

type CategoryOgCardSource = {
  categoryId: number
  name: string
  photoUrl: string
};

const uploadOgCard = async (endpoint: string, idField: string, id: number, card: Blob): Promise<string> => {
  const form = new FormData();

  form.append(idField, String(id));
  form.append('file', card, 'og.jpg');

  const { url } = await $fetch<{ url: string }>(endpoint, { method: 'POST', body: form });

  return url;
};

// Рисует карточку для шаринга в браузере и сохраняет её за товаром или категорией
export function useOgCard() {
  const generateProductOgCard = async ({ productId, title, categoryName, photoUrl }: ProductOgCardSource) => {
    const card = await renderOgCard({ title, kicker: categoryName?.trim() || OG_CARD_FALLBACK_KICKER, photoUrl });

    return uploadOgCard('/api/admin/products/og-image', 'product_id', productId, card);
  };

  const generateCategoryOgCard = async ({ categoryId, name, photoUrl }: CategoryOgCardSource) => {
    const card = await renderOgCard({ title: name, kicker: OG_CARD_FALLBACK_KICKER, photoUrl });

    return uploadOgCard('/api/admin/categories/og-image', 'category_id', categoryId, card);
  };

  return { generateProductOgCard, generateCategoryOgCard };
}
