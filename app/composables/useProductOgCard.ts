import { renderProductOgCard } from '~/utils/ogCardCanvas';


export const OG_CARD_FALLBACK_KICKER = 'Colecção';

type OgCardSource = {
  productId: number
  title: string
  categoryName?: string | null
  photoUrl: string
};

// Рисует карточку для шаринга в браузере и сохраняет её за товаром
export function useProductOgCard() {
  const generateOgCard = async ({ productId, title, categoryName, photoUrl }: OgCardSource): Promise<string> => {
    const card = await renderProductOgCard({
      title,
      kicker: categoryName?.trim() || OG_CARD_FALLBACK_KICKER,
      photoUrl,
    });
    const form = new FormData();

    form.append('product_id', String(productId));
    form.append('file', card, 'og.jpg');

    const { url } = await $fetch<{ url: string }>('/api/admin/products/og-image', { method: 'POST', body: form });

    return url;
  };

  return { generateOgCard };
}
