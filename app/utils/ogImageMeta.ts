import { OG_CARD } from '~/utils/ogCard';

// Карточки для шаринга страниц без своей картинки из базы; файлы делает scripts/og-cards.mjs
export const PAGE_OG_IMAGES = {
  'products': '/og/products.jpg',
  'about': '/og/about.jpg',
  'delivery': '/og/delivery.jpg',
  'return-policy': '/og/return-policy.jpg',
  'contacts': '/og/contacts.jpg',
  'pickup-points': '/og/pickup-points.jpg',
  'terms-of-use': '/og/terms-of-use.jpg',
  'privacy-policy': '/og/privacy-policy.jpg',
} as const;

export type OgPageName = keyof typeof PAGE_OG_IMAGES;

export const buildPageOgImageMeta = (page: OgPageName, alt: string) => {
  const url = new URL(PAGE_OG_IMAGES[page], 'https://amoda.ao').href;

  return [
    { property: 'og:image', content: url },
    { property: 'og:image:secure_url', content: url },
    { property: 'og:image:width', content: String(OG_CARD.width) },
    { property: 'og:image:height', content: String(OG_CARD.height) },
    { property: 'og:image:alt', content: alt },
    { name: 'twitter:image', content: url },
    { name: 'twitter:image:alt', content: alt },
  ];
};
