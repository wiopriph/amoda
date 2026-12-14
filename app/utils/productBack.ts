import type { RouteLocationRaw } from 'vue-router';


type Breadcrumb = {
  to: RouteLocationRaw
};

const CATALOG_ROUTE: RouteLocationRaw = { name: 'products' };

const isHomeRoute = (to: RouteLocationRaw) => typeof to === 'object' && 'name' in to && to.name === 'index';

// vue-router кладёт адрес предыдущей страницы сайта в history.state.back;
// у пришедших из поиска или по ссылке его нет
export const hasInternalHistory = (historyState: unknown) =>
  typeof (historyState as { back?: unknown } | null)?.back === 'string';

// Куда вести "назад", когда истории внутри сайта нет: в категорию товара.
// Последняя крошка - сам товар, перед ней его категория
export const pickBackFallback = (breadcrumbs: Breadcrumb[]): RouteLocationRaw => {
  const categoryCrumb = breadcrumbs.at(-2);

  if (!categoryCrumb || isHomeRoute(categoryCrumb.to)) {
    return CATALOG_ROUTE;
  }

  return categoryCrumb.to;
};
