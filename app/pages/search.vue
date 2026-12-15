<script setup lang="ts">
import type { EmptyStateAction } from '~/components/EmptyState.vue';
import { useAnalyticsEvent } from '~/composables/useAnalyticsEvent';
import { makeGa4Item } from '~/utils/ga4';
import { PRODUCTS_PER_PAGE } from '~/constants/catalog';
import type { CatalogProductCard } from '#shared/types/catalog';
import { pricePresetToQuery } from '#shared/constants/priceFilters';


definePageMeta({ name: 'search' });

const title = 'Pesquisar produtos | Amoda';
const description = 'Pesquisa roupa feminina na Amoda em Luanda. Escolhe online, experimenta primeiro e paga só o que gostar.';

useHead({
  title,
  meta: [
    { name: 'description', content: description },
    { name: 'robots', content: 'noindex, follow' },
  ],
});

const route = useRoute();
const router = useRouter();

const searchInput = ref(String(route.query.q ?? ''));
const submittedQuery = computed(() => String(route.query.q ?? '').trim());
const page = computed(() => Math.max(1, Number(route.query.page || 1)));

let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

watch(searchInput, (value) => {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
  }

  searchDebounceTimer = setTimeout(() => {
    router.replace({
      query: {
        ...route.query,
        q: value.trim() || undefined,
        page: undefined,
      },
    });
  }, 400);
});

const {
  appliedFilters,
  activeFilterCount,
  isFilterOpen,
  applyFilters,
  activeChips,
  removeChip,
  clearAllFilters,
} = useCatalogFilters();

const filterBaseQuery = computed(() => ({ q: submittedQuery.value }));

const { data: searchResponse, pending: isSearchPending } = useFetch('/api/catalog/list', {
  query: {
    q: submittedQuery,
    page,
    sort: computed(() => route.query.sort),
    size: computed(() => route.query.size),
    color: computed(() => route.query.cor),
    'min_price': computed(() => pricePresetToQuery(route.query.preco as string).min_price),
    'max_price': computed(() => pricePresetToQuery(route.query.preco as string).max_price),
    limit: PRODUCTS_PER_PAGE,
  },
  watch: [() => route.fullPath],
  immediate: true,
});

const { data: facets } = useFetch('/api/catalog/facets', {
  query: { q: submittedQuery },
  watch: [submittedQuery],
});

const searchResults = computed(() => submittedQuery.value ? searchResponse.value?.items || [] : []);
const totalResults = computed(() => submittedQuery.value ? searchResponse.value?.total || 0 : 0);

const getPaginationTo = (pageNumber: number) => ({
  query: {
    ...route.query,
    page: pageNumber === 1 ? undefined : pageNumber,
  },
});

const { trackSelectItem } = useAnalyticsEvent();

const trackResultSelect = (product: CatalogProductCard) => {
  const variantId = Number(product.default_variant_id);
  const sizeId = Number(product.default_size_id);

  if (!variantId || !sizeId) {
    return;
  }

  trackSelectItem({
    listId: 'search_results',
    listName: 'Search results',
    items: [
      makeGa4Item({
        productId: product.id,
        name: product.title,
        brand: product.brand_name ?? undefined,
        price: product.price ?? 0,
        quantity: 1,
        variantId,
        sizeId,
        variantLabel: product.default_variant_color ?? undefined,
        sizeLabel: product.default_size_label ?? undefined,
      }),
    ],
  });
};

const searchInputRef = ref<any>(null);

onMounted(() => {
  if (!submittedQuery.value) {
    searchInputRef.value?.inputRef?.focus?.();
  }
});

const { makeWhatsappHref } = useWhatsappLink();
const whatsappHref = makeWhatsappHref(() => `Olá! Estou à procura de: ${submittedQuery.value || 'uma peça'}. Podem ajudar?`);

const emptyActions = computed<EmptyStateAction[]>(() => [
  ...(activeFilterCount.value ? [{ label: 'Limpar filtros', onClick: clearAllFilters }] : []),
  { label: 'Ver produtos', to: { name: 'index' } },
  { label: 'Pedir ajuda no WhatsApp', to: whatsappHref.value, target: '_blank', icon: 'i-simple-icons-whatsapp' },
]);
</script>

<template>
  <UPage>
    <UPageBody class="mx-auto max-w-6xl space-y-0 sm:px-6 lg:px-8">
      <section
        class="px-2 sm:px-0"
      >
        <h1 class="heading-page">
          Pesquisar
        </h1>

        <UInput
          ref="searchInputRef"
          v-model="searchInput"
          icon="i-lucide-search"
          size="xl"
          placeholder="Vestido, biquíni, conjunto..."
          autocomplete="off"
          class="mt-5 w-full sm:max-w-md"
          :loading="isSearchPending"
        />

        <p
          v-if="submittedQuery && !isSearchPending"
          class="mt-3 text-sm text-muted"
        >
          {{ totalResults }} {{ totalResults === 1 ? 'resultado' : 'resultados' }} para «{{ submittedQuery }}»
        </p>
      </section>

      <CatalogFilterBar
        v-if="submittedQuery"
        :activeFilterCount="activeFilterCount"
        :activeChips="activeChips"
        class="mt-5"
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
        v-if="!submittedQuery"
        icon="i-lucide-search"
        title="O que procuras hoje?"
        description="Escreve o nome da peça — vestido, biquíni, conjunto — e vê o que temos para ti."
      />

      <CatalogGrid
        v-else-if="isSearchPending"
        isPending
        class="mt-6"
      />

      <EmptyState
        v-else-if="!searchResults.length"
        :actions="emptyActions"
        :description="`Não encontrámos nada para «${submittedQuery}». Tente outra palavra ou fale connosco — podemos ajudar a encontrar.`"
        icon="i-lucide-search-x"
        title="Nenhum resultado encontrado."
      />

      <section
        v-else
        class="mt-6"
      >
        <CatalogGrid>
          <ProductCard
            v-for="searchProduct in searchResults"
            :key="searchProduct.id"
            :product="searchProduct"
            @select="trackResultSelect(searchProduct)"
          />
        </CatalogGrid>

        <div
          v-if="totalResults > PRODUCTS_PER_PAGE"
          class="mt-8 flex justify-center"
        >
          <UPagination
            :page="page"
            :itemsPerPage="PRODUCTS_PER_PAGE"
            :total="totalResults"
            :to="getPaginationTo"
          />
        </div>
      </section>
    </UPageBody>
  </UPage>
</template>
