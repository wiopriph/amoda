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
export const loadLlmsData = async (event: H3Event, maxProducts = Infinity): Promise<LlmsData> => {
  const [categories, catalog, articles, offices] = await Promise.all([
    loadCategories(event).catch(() => []),
    loadProducts(event, maxProducts).catch(() => ({ products: [], total: 0 })),
    loadArticles(event).catch(() => []),
    loadOffices(event).catch(() => []),
  ]);

  return {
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
};

// Файл собирается из базы не чаще раза в час: роботы и повторные запросы получают готовый текст
export const llmsCacheOptions = (name: string) => ({ name, maxAge: 60 * 60, swr: true, getKey: () => 'text' });

export const sendLlmsText = (event: H3Event, text: string) => {
  setHeader(event, 'Content-Type', 'text/markdown; charset=utf-8');

  return text;
};
