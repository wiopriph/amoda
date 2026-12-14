export type AccountNavItem = {
  key: 'orders' | 'favorites' | 'coupons' | 'profile'
  label: string
  routeName: string
  pathPrefixes: string[]
};

export const ACCOUNT_NAV_ITEMS: AccountNavItem[] = [
  { key: 'orders', label: 'Pedidos', routeName: 'conta', pathPrefixes: ['/conta/pedidos'] },
  { key: 'favorites', label: 'Favoritos', routeName: 'favorites', pathPrefixes: ['/favorites'] },
  { key: 'coupons', label: 'Cupões', routeName: 'conta-cupoes', pathPrefixes: ['/conta/cupoes'] },
  { key: 'profile', label: 'Dados', routeName: 'conta-dados', pathPrefixes: ['/conta/dados'] },
];

// Сам /conta - это список заказов; остальные разделы узнаём по началу пути
export const findActiveAccountNavKey = (path: string): AccountNavItem['key'] | null => {
  const cleanPath = path.replace(/\/+$/, '') || '/';

  if (cleanPath === '/conta') {
    return 'orders';
  }

  return ACCOUNT_NAV_ITEMS.find(navItem => navItem.pathPrefixes.some(prefix => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)))?.key ?? null;
};
