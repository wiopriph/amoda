export type TabKey = 'home' | 'catalog' | 'favorites' | 'cart' | 'account';

// На этих экранах внизу своя главная кнопка или форма, таб-бар бы с ней спорил
const ROUTES_WITHOUT_TAB_BAR = ['product-slug', 'checkout', 'auth', 'entrar'];

const TAB_BY_ROUTE: Record<string, TabKey> = {
  'index': 'home',
  'category-slug': 'catalog',
  'products': 'catalog',
  'favorites': 'favorites',
  'cart': 'cart',
};

export const hasTabBar = (routeName: unknown) =>
  typeof routeName === 'string' && !ROUTES_WITHOUT_TAB_BAR.includes(routeName);

export const activeTabKey = (routeName: unknown): TabKey | null => {
  if (typeof routeName !== 'string') {
    return null;
  }

  if (routeName.startsWith('conta')) {
    return 'account';
  }

  return TAB_BY_ROUTE[routeName] ?? null;
};
