import { serverSupabaseServiceRole } from '#supabase/server';
import { couponSummary } from '~~/server/utils/coupons';
import { createTextCache } from '#shared/utils/textCache';


const WELCOME_CACHE_MS = 5 * 60 * 1000;
const WELCOME_CACHE_KEY = 'welcome';

// Кэш Nitro на Cloudflare отдавал 500 (общий промис между запросами), поэтому храним готовый JSON
const welcomeCache = createTextCache(WELCOME_CACHE_MS);

// Для блока-стимула гостю в корзине: какой купон ждёт после регистрации
export default defineEventHandler(async (event) => {
  const cachedJson = welcomeCache.get(WELCOME_CACHE_KEY);

  if (cachedJson !== null) {
    return JSON.parse(cachedJson);
  }

  const client = await serverSupabaseServiceRole(event) as any;

  const { data, error } = await client
    .from('coupons')
    .select('code, discount_type, value')
    .eq('note', 'welcome')
    .eq('active', true)
    .limit(1)
    .maybeSingle();

  const summary = data ? couponSummary(data) : null;

  // Ответ после сбоя базы не запоминаем: иначе купон пропадёт у всех на пять минут
  if (!error) {
    welcomeCache.set(WELCOME_CACHE_KEY, JSON.stringify(summary));
  }

  return summary;
});
