<script setup lang="ts">
import { useAnalyticsEvent } from '~/composables/useAnalyticsEvent';
import { makeGa4Item } from '~/utils/ga4';
import { pickHeroLook } from '~/utils/homeHero';
import { SHOWCASE_PRODUCTS_COUNT } from '~/constants/catalog';
import type { CatalogProductCard } from '#shared/types/catalog';


definePageMeta({ name: 'index' });

const title = 'Amoda - Moda feminina em Luanda ao alcance de todos';
const description = 'Escolhe moda feminina online em Luanda, seleciona sem pagar, experimenta com calma e leva só as peças que combinam contigo.';

useHead({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:url', content: 'https://amoda.ao/' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
  ],
  link: [
    { rel: 'canonical', href: 'https://amoda.ao/' },
  ],
});

// Своей съёмки пока нет: кадр hero берём у этого товара, запасной - свежая новинка
const HERO_PRODUCT_SLUG = 'vestido-longo-jacquard-com-gola-quadrada';

const route = useRoute();

const [
  { data: catalogResponse, error: catalogError },
  { data: heroItemResponse },
  { data: categoriesResponse },
] = await Promise.all([
  useFetch('/api/catalog/list', {
    // Один товар сверх сетки - запас на исключение товара из hero
    query: { limit: SHOWCASE_PRODUCTS_COUNT + 1, sort: 'new' },
    watch: [() => route.fullPath],
  }),
  useFetch('/api/catalog/item', {
    query: { slug: HERO_PRODUCT_SLUG },
  }),
  useFetch('/api/categories/list'),
]);

const products = computed(() => catalogResponse.value?.items || []);

const heroLook = computed(() => pickHeroLook(heroItemResponse.value as any, products.value));

// Сетка новинок без товара из hero - иначе он дважды на одном экране
const gridProducts = computed(() => products.value.filter(product => product.slug !== heroLook.value?.slug).slice(0, SHOWCASE_PRODUCTS_COUNT));

// Витрина категорий: все, кроме корневой (у корня нет parent_id)
const showcaseCategories = computed(() =>
  (categoriesResponse.value || []).filter((category: any) => category.parent_id),
);


const { trackViewItemList, trackSelectItem } = useAnalyticsEvent();

const mapProductToGa4Item = (product: CatalogProductCard, index?: number) => {
  const variantId = Number(product.default_variant_id);
  const sizeId = Number(product.default_size_id);

  if (!variantId || !sizeId) {
    return null;
  }

  return makeGa4Item({
    productId: product.id,
    name: product.title,
    brand: product.brand_name ?? undefined,
    price: product.price ?? 0,
    quantity: 1,
    variantId,
    sizeId,
    variantLabel: product.default_variant_color ?? undefined,
    sizeLabel: product.default_size_label ?? undefined,
    categoryName: product.primary_category_id ? String(product.primary_category_id) : undefined,
    index,
  });
};

if (import.meta.client) {
  watch(
    () => route.fullPath,
    () => {
      const analyticsItems = gridProducts.value
        .map((product, productIndex) => mapProductToGa4Item(product, productIndex + 1))
        .filter(Boolean);

      trackViewItemList({
        listId: 'home_new',
        listName: 'Home new arrivals',
        items: analyticsItems as any,
      });
    },
    { immediate: true },
  );
}

const sendSelectProductEvent = (product: CatalogProductCard) => {
  const analyticsItem = mapProductToGa4Item(product);

  if (!analyticsItem) {
    return;
  }

  trackSelectItem({
    listId: 'home_new',
    listName: 'Home new arrivals',
    items: [analyticsItem],
  });
};

// Один блок «Como funciona» вместо «Como comprar» + «Por que comprar»:
// выгоды вшиты в шаги, каждое сообщение звучит на странице один раз
const shoppingSteps = [
  {
    title: 'Escolhe no site',
    description: 'Adiciona as peças que queres experimentar e envia o pedido. Sem pagamento online.',
  },
  {
    title: 'Experimenta com calma',
    description: 'Entregamos em casa ou levantas no nosso showroom. Provas tudo com calma antes de decidir.',
  },
  {
    title: 'Pagas só o que gostar',
    description: 'Em dinheiro ou TPA, na entrega.',
  },
];

// Компактный SEO-абзац на «tu», без повторов сообщений страницы
const seoDescription = 'A Amoda é uma loja online de roupa feminina em Angola. Escolhes as peças no site, recebes sem pagamento antecipado e experimentas antes de decidir. Se gostares, levas e pagas na hora — em dinheiro ou TPA. Se não gostares, devolves sem custo. Entregamos em Luanda e enviamos para as províncias.';


// На телефоне сетка новинок короче: пять рядов карточек отодвигали отзывы слишком далеко
const PHONE_GRID_LIMIT = 6;

const startShoppingTo = { name: 'products' } as const;
</script>

<template>
  <UPage>
    <UPageBody class="mx-auto mt-2 max-w-6xl sm:mt-4 sm:px-6 lg:mt-6 lg:px-8">
      <HomeHero :look="heroLook" />

      <HomeCategories
        v-if="showcaseCategories.length"
        :categories="showcaseCategories"
        class="mt-6 sm:mt-8"
      />

      <section class="mt-6 sm:mt-10">
        <div class="flex items-baseline justify-between gap-3">
          <h2 class="heading-section">
            Novidades
          </h2>

          <NuxtLink
            :to="startShoppingTo"
            class="shrink-0 text-sm text-toned underline underline-offset-4 transition hover:text-highlighted"
          >
            Ver todos
          </NuxtLink>
        </div>

        <UAlert
          v-if="catalogError"
          class="mt-5"
          color="error"
          variant="soft"
          title="Erro ao carregar os produtos."
        />

        <CatalogGrid
          v-else
          class="mt-5"
        >
          <ProductCard
            v-for="(product, productIndex) in gridProducts"
            :key="product.id"
            :product="product"
            :class="productIndex >= PHONE_GRID_LIMIT ? 'hidden sm:block' : ''"
            @select="sendSelectProductEvent(product)"
          />
        </CatalogGrid>

        <UButton
          v-if="gridProducts.length > PHONE_GRID_LIMIT"
          :to="startShoppingTo"
          variant="outline"
          size="lg"
          class="mt-6 w-full justify-center sm:hidden"
        >
          Ver todos os produtos
        </UButton>
      </section>

      <TrustProofs />

      <section class="mt-6 sm:mt-10">
        <h2 class="heading-section">
          Como funciona
        </h2>

        <ol class="mt-5 grid gap-x-8 md:grid-cols-3">
          <li
            v-for="(step, stepIndex) in shoppingSteps"
            :key="step.title"
            class="flex gap-4 border-t border-neutral-200 py-4 md:block md:py-5"
          >
            <span
              class="w-6 shrink-0 font-display text-2xl leading-none text-dimmed md:block"
              v-text="stepIndex + 1"
            />

            <div class="md:mt-3">
              <h3
                class="heading-item"
                v-text="step.title"
              />

              <p
                class="mt-1 text-sm leading-6 text-muted"
                v-text="step.description"
              />
            </div>
          </li>
        </ol>
      </section>

      <section class="mt-8 border-t border-neutral-100 pt-6 sm:mt-12">
        <h2 class="text-sm font-bold text-muted">
          Loja online de roupa feminina em Luanda
        </h2>

        <p
          class="mt-2 text-xs leading-6 text-dimmed sm:text-sm"
          v-text="seoDescription"
        />
      </section>
    </UPageBody>
  </UPage>
</template>
