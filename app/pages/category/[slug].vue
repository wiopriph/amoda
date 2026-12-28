<script setup lang="ts">
import type { EmptyStateAction } from '~/components/EmptyState.vue';
/* eslint-disable camelcase */
import { useAnalyticsEvent } from '~/composables/useAnalyticsEvent';
import { makeGa4Item } from '~/utils/ga4';
import { sanitizeHtml } from '~/utils/sanitizeHtml';
import { CURRENCY } from '~/constants/currency';
import { PRODUCTS_PER_PAGE } from '~/constants/catalog';
import { OG_CARD } from '~/utils/ogCard';
import type { CatalogProductCard } from '#shared/types/catalog';
import { pricePresetToQuery } from '#shared/constants/priceFilters';


definePageMeta({ name: 'category-slug' });

const route = useRoute();
const page = ref(Math.max(1, Number(route.query.page || 1)));
const productsSection = ref<HTMLElement | null>(null);
const {
  appliedFilters,
  activeFilterCount,
  isFilterOpen,
  applyFilters,
  activeChips,
  removeChip,
  clearAllFilters,
} = useCatalogFilters(() => {
  page.value = 1; 
});

// Stable reference — an inline object literal in the template would be
// recreated on every render and falsely trigger the sheet's count refetch
const filterBaseQuery = computed(() => ({ slug: route.params.slug }));

const [
  {
    data: catalogResponse,
    error: catalogError,
    pending: isCatalogPending,
  },
  { data: categoryNavigation },
  { data: facets },
] = await Promise.all([
  useFetch('/api/catalog/list', {
    query: {
      slug: route.params.slug,
      page,
      q: computed(() => route.query.q),
      sort: computed(() => route.query.sort),
      size: computed(() => route.query.size),
      color: computed(() => route.query.cor),
      min_price: computed(() => pricePresetToQuery(route.query.preco as string).min_price),
      max_price: computed(() => pricePresetToQuery(route.query.preco as string).max_price),
      limit: PRODUCTS_PER_PAGE,
    },
    watch: [() => route.fullPath],
  }),
  useFetch('/api/catalog/category-navigation', {
    query: { slug: route.params.slug },
    watch: [() => route.fullPath],
  }),
  useFetch('/api/catalog/facets', {
    query: { slug: route.params.slug },
    watch: [() => route.params.slug],
  }),
]);

const router = useRouter();

if (catalogError.value || !catalogResponse.value) {
  throw createError({ statusCode: 404 });
}

const totalProducts = computed(() => catalogResponse.value!.total || 0);
const pageCount = computed(() => Math.max(1, Math.ceil(totalProducts.value / PRODUCTS_PER_PAGE)));

const getPaginationTo = (pageNumber: number) => ({
  query: {
    ...route.query,
    page: pageNumber === 1 ? undefined : pageNumber,
  },
});

if (import.meta.client) {
  watch(
    () => route.query.page,
    async () => {
      await nextTick();
      productsSection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
  );
}

const category = computed(() => catalogResponse.value!.category);
const categoryTitle = computed(() => category.value?.name || '');
const categoryH1 = computed(() => category.value?.h1_override || categoryTitle.value);
const categoryProducts = computed(() => catalogResponse.value!.items || []);

const breadcrumbItems = computed(() => (catalogResponse.value!.breadcrumbs || []).map((breadcrumb) => ({
  label: breadcrumb.label,
  to: breadcrumb.to,
})));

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
      const ga4Items = categoryProducts.value
        .map((product, productIndex) => mapProductToGa4Item(product, productIndex + 1))
        .filter(Boolean);

      trackViewItemList({
        listId: category.value?.id ? String(category.value.id) : '',
        listName: categoryTitle.value || '',
        items: ga4Items as any,
      });
    },
    { immediate: true },
  );
}

const trackProductSelect = (product: CatalogProductCard) => {
  const ga4Item = mapProductToGa4Item(product);

  if (!ga4Item) {
    return;
  }

  trackSelectItem({
    listId: category.value?.id ? String(category.value.id) : undefined,
    listName: categoryTitle.value || undefined,
    items: [ga4Item],
  });
};


const requestUrl = useRequestURL();

const categorySeoSource = computed(() => ({
  name: categoryTitle.value,
  seoTitle: category.value?.seo_title,
  seoDescription: category.value?.seo_description,
  minPrice: facets.value?.priceMin,
}));
const title = computed(() => buildCategoryTitle(categorySeoSource.value));
const description = computed(() => buildCategoryDescription(categorySeoSource.value));
// в HTML-разметке переносы между тегами не значат ничего, сохраняем их только в простом тексте
const isSeoContentPlainText = computed(() => !/<[a-z]/i.test(category.value?.seo_content ?? ''));
// Карточка для шаринга из админки; без неё квадратная картинка категории (400) или логотип (2048)
const ogImage = computed(() => {
  if (category.value?.og_image) {
    return { url: category.value.og_image, width: OG_CARD.width, height: OG_CARD.height };
  }

  if (category.value?.image) {
    return { url: category.value.image, width: 400, height: 400 };
  }

  return { url: 'https://amoda.ao/logo.webp', width: 2048, height: 2048 };
});
const canonicalUrl = computed(() => {
  // Paginated pages are self-canonical so Google indexes products beyond page 1;
  // filter/sort params are intentionally dropped
  const pageNumber = Math.max(1, Number(route.query.page || 1));
  const path = router.resolve({
    name: 'category-slug',
    params: { slug: route.params.slug },
    query: pageNumber > 1 ? { page: pageNumber } : {},
  }).fullPath;

  return new URL(path, requestUrl.origin).href;
});

const breadcrumbSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: (catalogResponse.value!.breadcrumbs || []).map((breadcrumb, breadcrumbIndex) => ({
    '@type': 'ListItem',
    position: breadcrumbIndex + 1,
    name: breadcrumb.label,
    item: new URL(router.resolve(breadcrumb.to).fullPath || '/', requestUrl.origin).href,
  })),
}));

const itemListSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: title.value,
  numberOfItems: categoryProducts.value.length,
  itemListOrder: 'http://schema.org/ItemListOrderAscending',
  itemListElement: categoryProducts.value.map((product, productIndex) => {
    const productUrl = new URL(
      router.resolve({ name: 'product-slug', params: { slug: product.slug } }).fullPath || '/',
      requestUrl.origin,
    ).href;

    return {
      '@type': 'ListItem',
      position: productIndex + 1,
      url: productUrl,
      item: {
        '@type': 'Product',
        name: product.title,
        image: product.image || 'https://amoda.ao/placeholder.webp',
        brand: product.brand_name || undefined,
        offers: {
          '@type': 'Offer',
          url: productUrl,
          priceCurrency: CURRENCY,
          price: product.price || 0,
          availability: 'https://schema.org/InStock',
        },
      },
    };
  }),
}));

useHead(() => ({
  title: title.value,
  meta: [
    { name: 'description', content: description.value },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:title', content: title.value },
    { property: 'og:description', content: description.value },
    { property: 'og:image', content: ogImage.value.url },
    { property: 'og:image:secure_url', content: ogImage.value.url },
    { property: 'og:image:width', content: String(ogImage.value.width) },
    { property: 'og:image:height', content: String(ogImage.value.height) },
    { property: 'og:image:alt', content: categoryTitle.value },
    { name: 'twitter:title', content: title.value },
    { name: 'twitter:description', content: description.value },
    { name: 'twitter:image', content: ogImage.value.url },
    { name: 'twitter:image:alt', content: categoryTitle.value },
  ],
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbSchema.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(itemListSchema.value) },
  ],
}));

const emptyActions = computed<EmptyStateAction[]>(() => [
  ...(activeFilterCount.value ? [{ label: 'Limpar filtros', onClick: clearAllFilters }] : []),
  { label: 'Ver todas as peças', to: { name: 'products' } },
]);
</script>

<template>
  <UPage>
    <UPageBody class="mx-auto mt-4 max-w-6xl space-y-0 sm:mt-8 sm:px-6 lg:px-8">
      <section class="px-2 sm:px-0">
        <!-- Крошки видны и на мобиле: направление «вверх» по дереву, чипы ниже — «вглубь» -->
        <nav
          v-if="breadcrumbItems.length > 1"
          aria-label="Breadcrumb"
          class="-mx-1 flex items-center gap-1 overflow-x-auto whitespace-nowrap px-1 text-xs text-dimmed [-ms-overflow-style:none] [scrollbar-width:none] sm:text-sm [&::-webkit-scrollbar]:hidden"
        >
          <template
            v-for="(breadcrumbItem, breadcrumbIndex) in breadcrumbItems"
            :key="breadcrumbItem.label"
          >
            <span
              v-if="breadcrumbIndex === breadcrumbItems.length - 1"
              aria-current="page"
              class="font-semibold text-highlighted"
              v-text="breadcrumbItem.label"
            />

            <NuxtLink
              v-else
              :to="breadcrumbItem.to"
              class="transition hover:text-highlighted"
            >
              {{ breadcrumbItem.label }}
            </NuxtLink>

            <UIcon
              v-if="breadcrumbIndex < breadcrumbItems.length - 1"
              name="i-lucide-chevron-right"
              class="size-3.5 shrink-0 text-neutral-300"
            />
          </template>
        </nav>

        <div class="mt-3 sm:mt-4">
          <h1
            class="heading-page"
            v-text="categoryH1"
          />

          <p
            class="mt-2 line-clamp-2 max-w-3xl whitespace-pre-line text-sm leading-6 text-muted sm:mt-3 sm:line-clamp-none sm:text-base"
            v-text="description"
          />
        </div>

        <div
          v-if="categoryNavigation?.items?.length"
          class="mt-4 sm:mt-5"
        >
          <CategoryPills :navigation="categoryNavigation" />
        </div>
      </section>

      <CatalogFilterBar
        :activeFilterCount="activeFilterCount"
        :activeChips="activeChips"
        :total="isCatalogPending ? null : totalProducts"
        @open="isFilterOpen = true"
        @remove-chip="removeChip"
        @clear-all="clearAllFilters"
      />

      <CatalogFilterSheet
        v-model:open="isFilterOpen"
        :facets="facets"
        :applied="appliedFilters"
        :baseQuery="filterBaseQuery"
        @apply="applyFilters"
      />

      <EmptyState
        v-if="!isCatalogPending && !categoryProducts.length"
        :actions="emptyActions"
        icon="i-lucide-shirt"
        title="Ainda não há itens nesta categoria."
        description="Nenhum produto com estes filtros. Tente outro tamanho ou veja outras categorias."
      />

      <section
        v-else
        ref="productsSection"
        class="mt-6 scroll-mt-40"
      >
        <CatalogGrid
          v-if="isCatalogPending"
          :skeletonCount="PRODUCTS_PER_PAGE"
          isPending
        />

        <CatalogGrid v-else>
          <ProductCard
            v-for="categoryProduct in categoryProducts"
            :key="categoryProduct.id"
            :product="categoryProduct"
            @select="trackProductSelect(categoryProduct)"
          />
        </CatalogGrid>

        <div
          v-if="pageCount > 1"
          class="mt-8 flex justify-center"
          :class="{ 'pointer-events-none opacity-60': isCatalogPending }"
        >
          <UPagination
            v-model:page="page"
            :itemsPerPage="PRODUCTS_PER_PAGE"
            :total="totalProducts"
            :to="getPaginationTo"
          />
        </div>
      </section>

      <section
        v-if="category?.seo_content"
        class="mt-12 border-t border-neutral-100 px-2 pt-8 sm:px-0"
      >
        <div
          class="max-w-3xl text-sm leading-7 text-muted [&_a]:underline [&_a]:underline-offset-4 [&>*+*]:mt-3"
          :class="{ 'whitespace-pre-line': isSeoContentPlainText }"
          v-html="sanitizeHtml(category.seo_content)"
        />
      </section>
    </UPageBody>
  </UPage>
</template>
