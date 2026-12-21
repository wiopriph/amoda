import type { H3Event } from 'h3';
import { queryCollection } from '@nuxt/content/server';
import { serverSupabaseClient } from '#supabase/server';
import {
  COMPANY_ADDRESS,
  COMPANY_ADDRESS_MAP_LINK,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  FACEBOOK_LINK,
  INSTAGRAM_LINK,
  TIKTOK_LINK,
} from '~~/app/constants/contacts';
import { resolveOfficeMapUrl, type OpeningHours } from '#shared/utils/openingHours';
import type { CatalogListResponse } from '#shared/types/catalog';
import type { LlmsArticle, LlmsCategory, LlmsData, LlmsOffice, LlmsProduct } from '#shared/utils/llmsText';
import { createTextCache } from '#shared/utils/textCache';


type CategoryRow = LlmsCategory & { 'parent_id': number | null };

type OfficeRow = {
  name: string
  address?: string | null
  phone?: string | null
  'opening_hours'?: OpeningHours | null
  'map_url'?: string | null
  'location_lat'?: number | null
  'location_lng'?: number | null
};

// Столько отдаёт /api/catalog/list за один запрос
const CATALOG_PAGE_SIZE = 100;
const CATALOG_MAX_PAGES = 20;

const loadCategories = async (event: H3Event): Promise<LlmsCategory[]> => {
  const db = await serverSupabaseClient(event);

  const { data } = await db
    .from('categories')
    .select('name, slug, parent_id')
    .eq('active', true)
    .order('id', { ascending: true });

  // Только подкатегории: корневая "Roupas" дублирует /products
  return ((data || []) as CategoryRow[])
    .filter(category => category.parent_id)
    .map(({ name, slug }) => ({ name, slug }));
};

const loadProducts = async (event: H3Event, maxProducts: number): Promise<{ products: LlmsProduct[]; total: number }> => {
  const products: LlmsProduct[] = [];

  let total = 0;

  for (let page = 1; page <= CATALOG_MAX_PAGES && products.length < maxProducts; page += 1) {
    const response = await event.$fetch<CatalogListResponse>('/api/catalog/list', {
      query: { sort: 'new', page, limit: Math.min(CATALOG_PAGE_SIZE, maxProducts) },
    });

    total = response.total;
    products.push(...response.items.map(({ title, slug, price, colors }) => ({ title, slug, price, colors })));

    if (!response.items.length || products.length >= total) {
      break;
    }
  }

  return { products: products.slice(0, maxProducts), total };
};

const loadArticles = async (event: H3Event): Promise<LlmsArticle[]> => {
  const articles = await queryCollection(event, 'blog')
    .where('draft', '=', false)
    .select('path', 'title', 'description', 'faq', 'publishedAt')
    .order('publishedAt', 'DESC')
    .all();

  return articles.map(({ path, title, description, faq }) => ({ path, title, description, faq: faq || [] }));
};

const loadOffices = async (event: H3Event): Promise<LlmsOffice[]> => {
  const { items } = await event.$fetch<{ items: OfficeRow[] }>('/api/offices/list');

  return items.map(office => ({
    name: office.name,
    address: office.address,
    phone: office.phone,
    'opening_hours': office.opening_hours,
    mapUrl: resolveOfficeMapUrl(office),
  }));
};

// Ни одна секция не должна ронять файл: без неё текст всё равно валиден
export const loadLlmsData = async (event: H3Event, maxProducts = Infinity): Promise<{ data: LlmsData; isComplete: boolean }> => {
  let isComplete = true;

  const orEmpty = <Result>(fallback: Result) => () => {
    isComplete = false;

    return fallback;
  };

  const [categories, catalog, articles, offices] = await Promise.all([
    loadCategories(event).catch(orEmpty<LlmsCategory[]>([])),
    loadProducts(event, maxProducts).catch(orEmpty<{ products: LlmsProduct[]; total: number }>({ products: [], total: 0 })),
    loadArticles(event).catch(orEmpty<LlmsArticle[]>([])),
    loadOffices(event).catch(orEmpty<LlmsOffice[]>([])),
  ]);

  const data: LlmsData = {
    contacts: {
      phone: CONTACT_PHONE,
      email: CONTACT_EMAIL,
      address: COMPANY_ADDRESS,
      mapLink: COMPANY_ADDRESS_MAP_LINK,
      socials: [
        { label: 'Instagram', href: INSTAGRAM_LINK },
        { label: 'TikTok', href: TIKTOK_LINK },
        { label: 'Facebook', href: FACEBOOK_LINK },
      ],
    },
    categories,
    products: catalog.products,
    totalProducts: catalog.total,
    articles,
    offices,
  };

  return { data, isComplete };
};

// Файл собирается из базы не чаще раза в час на экземпляр сервера
const LLMS_CACHE_MS = 60 * 60 * 1000;
const llmsCache = createTextCache(LLMS_CACHE_MS);

export const serveLlmsText = async (
  event: H3Event,
  name: string,
  maxProducts: number,
  build: (data: LlmsData) => string,
) => {
  let text = llmsCache.get(name);

  if (text === null) {
    const { data, isComplete } = await loadLlmsData(event, maxProducts);

    text = build(data);

    // Текст с выпавшей секцией отдаём, но не запоминаем: следующий запрос соберёт заново
    if (isComplete) {
      llmsCache.set(name, text);
    }
  }

  setHeader(event, 'Content-Type', 'text/markdown; charset=utf-8');
  setHeader(event, 'Cache-Control', 'public, max-age=3600');

  return text;
};
