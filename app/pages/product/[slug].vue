<script setup lang="ts">
import { useAnalyticsEvent } from '~/composables/useAnalyticsEvent';
import { formatPrice } from '~/utils/formatPrice';
import { makeGa4Item } from '~/utils/ga4';
import { CURRENCY } from '~/constants/currency';
import { OG_CARD } from '~/utils/ogCard';
import { hasInternalHistory, pickBackFallback } from '~/utils/productBack';
import { buildSizeOptions, isVariantOutOfStock, pickFirstAvailableSizeId } from '~/utils/productStock';
import { colorLabel } from '#shared/constants/colors';
import { couponLabel, type CouponSummary } from '#shared/constants/coupons';


definePageMeta({ name: 'product-slug' });

const fallbackImage = '/placeholder.webp';

const route = useRoute();

// На телефоне рекомендации идут в две колонки: показываем два ряда, остальное - на широком экране
const PHONE_RECOMMENDED_LIMIT = 4;
const { data: productResponse, error: productError } = await useFetch('/api/catalog/item', {
  query: { slug: route.params.slug },
  watch: [() => route.fullPath],
});

if (productError.value) {
  throw createError({
    statusCode: productError.value.statusCode || 500,
    statusMessage: productError.value.statusMessage || productError.value.message,
  });
}

if (!productResponse.value) {
  throw createError({ statusCode: 404 });
}

const product = computed(() => productResponse.value?.product);
const productName = computed(() => product.value?.title || '');
const isProductAvailable = computed(() => product.value?.active !== false);

const breadcrumbs = computed(() =>
  (productResponse.value?.breadcrumbs || []).map((crumb: any) => ({
    label: crumb.label,
    to: crumb.to,
  })),
);

const recommendedProducts = computed(() => productResponse.value?.recommendations || []);

const variants = computed(() => product.value?.variants || []);

const selectedVariantId = ref<number | null>(null);
const selectedSizeId = ref<number | null>(null);

const activeVariant = computed(
  () => variants.value.find(variant => variant.id === selectedVariantId.value) || variants.value[0] || null,
);

watch(
  product,
  (loadedProduct) => {
    const firstVariant = loadedProduct?.variants?.[0];

    if (!firstVariant) {
      return;
    }

    selectedVariantId.value = firstVariant.id;
    selectedSizeId.value = pickFirstAvailableSizeId(firstVariant.sizes);
  },
  { immediate: true },
);

watch(selectedVariantId, () => {
  selectedSizeId.value = pickFirstAvailableSizeId(activeVariant.value?.sizes);
});

const variantOptions = computed(() =>
  variants.value.map((variant: any) => ({
    id: variant.id,
    color: variant.color ?? null,
    label: colorLabel(variant.color) || '—',
    isOutOfStock: isVariantOutOfStock(variant.sizes),
  })),
);

const areAllVariantsOutOfStock = computed(() =>
  variantOptions.value.length > 0 && variantOptions.value.every(variantOption => variantOption.isOutOfStock),
);

const galleryImages = computed(() => {
  const images = activeVariant.value?.images || [];

  return [...images].sort((firstImage: any, secondImage: any) => (firstImage.sort ?? 0) - (secondImage.sort ?? 0));
});

const gallerySlides = computed(() => galleryImages.value.map((image: any, imageIndex: number) => ({
  url: image.url,
  alt: image.alt || `${productName.value} - foto ${imageIndex + 1}`,
  index: imageIndex,
})));

const goBack = () => {
  if (hasInternalHistory(window.history.state)) {
    router.back();

    return;
  }

  router.push(pickBackFallback(breadcrumbs.value));
};


const unitPrice = computed(() => activeVariant.value?.price ?? 0);

const formattedPrice = computed(() => formatPrice(unitPrice.value));

const favoriteProduct = computed(() => ({
  id: product.value?.id ?? 0,
  slug: product.value?.slug || '',
  title: productName.value,
  // eslint-disable-next-line camelcase
  brand_name: product.value?.brand_name ?? null,
  price: unitPrice.value,
  image: galleryImages.value[0]?.url || null,
}));


const {
  add: addToCart,
  getQty,
  increment,
  decrement,
  isEmpty: isEmptyCart,
} = useCart();

const buildCartItemKey = (productId: number, variantId: number, sizeId: number) => `p${productId}-v${variantId}-s${sizeId}`;

const selectedSkuQuantity = computed(() => {
  const currentProduct = product.value;
  const selectedVariant = activeVariant.value;
  const selectedSize = selectedSizeId.value;

  if (!currentProduct?.id || !selectedVariant?.id || !selectedSize) {
    return 0;
  }

  return getQty(currentProduct.id, selectedVariant.id, selectedSize);
});

const selectedSkuKey = computed(() => {
  const currentProduct = product.value;
  const selectedVariant = activeVariant.value;
  const selectedSize = selectedSizeId.value;

  if (!currentProduct?.id || !selectedVariant?.id || !selectedSize) {
    return '';
  }

  return buildCartItemKey(currentProduct.id, selectedVariant.id, selectedSize);
});

const formattedMobilePrice = computed(() => {
  const quantity = selectedSkuQuantity.value || 1;

  return formatPrice(unitPrice.value * quantity);
});

const sizeOptions = computed(() => {
  const productId = product.value?.id;
  const variantId = activeVariant.value?.id;

  return buildSizeOptions(
    activeVariant.value?.sizes,
    sizeId => (productId && variantId ? getQty(productId, variantId, sizeId) : 0),
  );
});

const selectedSizeOption = computed(() =>
  sizeOptions.value.find((sizeOption) => sizeOption.id === selectedSizeId.value) || null,
);

const selectionSummary = computed(() => {
  const parts: string[] = [];

  const sizeLabel = selectedSizeOption.value?.label;

  if (sizeLabel) {
    parts.push(`Tamanho ${sizeLabel}`);
  }

  const color = colorLabel(activeVariant.value?.color);

  if (color) {
    parts.push(color);
  }

  return parts.join(' · ');
});

const sizePickerRef = useTemplateRef('sizePicker');

const areAllSizesOutOfStock = computed(() =>
  sizeOptions.value.length > 0 && sizeOptions.value.every(sizeOption => sizeOption.isOutOfStock),
);

const soldOutLabel = computed(() => {
  if (!areAllSizesOutOfStock.value) {
    return null;
  }

  return variantOptions.value.length > 1 && !areAllVariantsOutOfStock.value ? 'Esgotado nesta cor' : 'Esgotado';
});

const hasSelectableSizes = computed(() => sizeOptions.value.some(sizeOption => !sizeOption.isOutOfStock));

const mobileCtaLabel = computed(() => {
  if (selectedSizeId.value) {
    return 'Escolher';
  }

  return hasSelectableSizes.value ? 'Escolhe o tamanho' : 'Esgotado';
});

function onMobileCtaClick() {
  if (selectedSizeId.value) {
    addProductToCart();

    return;
  }

  if (hasSelectableSizes.value) {
    sizePickerRef.value?.highlight();
  }
}

const isIncrementDisabled = computed(() => {
  const sizeOption = selectedSizeOption.value;

  if (!sizeOption) {
    return true;
  }

  if (!sizeOption.hasStockInfo) {
    return false;
  }

  return selectedSkuQuantity.value >= sizeOption.stock;
});

const isCartDrawerOpen = ref(false);

const cartTo = { name: 'cart' } as const;

const addProductToCart = () => {
  if (!isProductAvailable.value || selectedSizeOption.value?.isOutOfStock) {
    return;
  }

  const currentProduct = product.value;
  const selectedVariant = activeVariant.value;
  const selectedSize = selectedVariant?.sizes?.find((size: any) => size.id === selectedSizeId.value);

  if (!currentProduct || !selectedVariant || !selectedSize) {
    return;
  }

  addToCart(currentProduct, selectedVariant, selectedSize, 1);
  isCartDrawerOpen.value = true;
};


const { trackViewItem, trackSelectItem } = useAnalyticsEvent();

watch(
  () => [product.value?.id, activeVariant.value?.id, selectedSizeId.value] as const,
  ([productId, variantId, sizeId]) => {
    if (!import.meta.client) {
      return;
    }

    const currentProduct = product.value;
    const selectedVariant = activeVariant.value;

    if (!isProductAvailable.value) {
      return;
    }

    if (!productId || !variantId || !currentProduct || !selectedVariant) {
      return;
    }

    if (!sizeId) {
      return;
    }

    const selectedSize = selectedSizeOption.value;

    if (!selectedSize) {
      return;
    }

    trackViewItem({
      items: [
        makeGa4Item({
          productId: currentProduct.id,
          name: currentProduct.title,
          brand: currentProduct.brand_name ?? undefined,
          price: selectedVariant.price ?? 0,
          quantity: 1,
          variantId: selectedVariant.id,
          sizeId: selectedSize.id,
          variantLabel: selectedVariant.color ?? undefined,
          sizeLabel: selectedSize.label ?? String(selectedSize.id),
          categoryName: currentProduct.primary_category_id ? String(currentProduct.primary_category_id) : undefined,
        }),
      ],
    });
  },
  { immediate: true },
);

const trackRecommendationSelect = (recommendedProduct: any) => {
  const recommendationVariant = recommendedProduct?.variants?.[0] ?? null;
  const recommendationSize = recommendationVariant?.sizes?.[0] ?? null;

  if (!recommendationVariant?.id || !recommendationSize?.id) {
    return;
  }

  trackSelectItem({
    listId: 'recommendations',
    listName: 'Recommendations',
    items: [
      makeGa4Item({
        productId: recommendedProduct.id,
        name: recommendedProduct.title,
        brand: recommendedProduct.brand_name,
        price: recommendationVariant.price ?? recommendedProduct.price ?? 0,
        quantity: 1,
        variantId: recommendationVariant.id,
        sizeId: recommendationSize.id,
        variantLabel: recommendationVariant.color ?? undefined,
        sizeLabel: recommendationSize.size ?? String(recommendationSize.id),
        categoryName: recommendedProduct.primary_category_id ? String(recommendedProduct.primary_category_id) : undefined,
      }),
    ],
  });
};


const router = useRouter();
const requestUrl = useRequestURL();

const productUrl = computed(() => {
  const path = router.resolve({ name: 'product-slug', params: { slug: product.value?.slug } }).fullPath || '/';

  return new URL(path, requestUrl.origin).href;
});

const { makeWhatsappHref } = useWhatsappLink();
const whatsappHref = makeWhatsappHref(() => `Olá! Tenho uma pergunta sobre este produto: ${productUrl.value}`);
const soldOutWhatsappHref = makeWhatsappHref(() => `Olá! O produto «${productName.value}» está esgotado. Podem avisar-me quando chegar? ${productUrl.value}`);

// Тихая подсказка гостю под ценой: welcome-купон ждёт после входа (ключ общий с CouponLine)
const { user } = useAuth();
const { data: welcomeCoupon } = await useFetch<CouponSummary | null>('/api/coupons/welcome', {
  key: 'coupon-welcome',
  server: false,
  immediate: !user.value,
  default: () => null,
});

const title = computed(() => buildProductTitle(productName.value, product.value?.primary_category_name));

// Короткая мета под лимит сниппета (~160 симв.) — полное описание остаётся на странице
const description = computed(() => {
  const price = unitPrice.value > 0 ? ` por ${formatPrice(unitPrice.value)}` : '';

  return `${productName.value}${price} na Amoda • Entrega em Luanda • Experimenta antes de pagar e leva só se gostares.`;
});
const seoImage = computed(() => galleryImages.value?.[0]?.url || fallbackImage);
// Для шаринга - горизонтальная карточка из админки; пока её нет, само фото товара
const ogCardImage = computed(() => product.value?.og_image || null);
const shareImage = computed(() => ogCardImage.value || seoImage.value);

const productSchema = computed(() => {
  const schema: Record<string, any> = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.value?.title,
    image: galleryImages.value.map((image: any) => image.url),
    description: product.value?.description || '',
    // sku — id товара: id первого варианта нестабилен (меняется при удалении варианта)
    sku: String(product.value?.id ?? ''),
    offers: {
      '@type': 'Offer',
      url: productUrl.value,
      availability: isProductAvailable.value ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      // Google показывает возврат и доставку в сниппете товара
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'AO',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 7,
        returnMethod: 'https://schema.org/ReturnInStore',
        returnFees: 'https://schema.org/FreeReturn',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: 0,
          currency: CURRENCY,
        },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'AO',
        },
      },
    },
  };

  if (product.value?.brand_name) {
    schema.brand = { '@type': 'Brand', name: product.value.brand_name };
  }

  if (isProductAvailable.value) {
    schema.offers.priceCurrency = CURRENCY;
    schema.offers.price = activeVariant.value?.price ?? 0;

    schema.offers.priceValidUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      .slice(0, 10);
  }

  return schema;
});

const breadcrumbSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: breadcrumbs.value.map((breadcrumbItem: any, breadcrumbIndex: number) => ({
    '@type': 'ListItem',
    position: breadcrumbIndex + 1,
    name: breadcrumbItem.label,
    item: new URL(router.resolve(breadcrumbItem.to).fullPath, requestUrl.origin).href,
  })),
}));

useHead(() => ({
  title: title.value,
  meta: [
    { name: 'description', content: description.value },
    { property: 'og:type', content: 'product' },
    { property: 'og:url', content: productUrl.value },
    { property: 'og:title', content: title.value },
    { property: 'og:description', content: description.value },
    { property: 'og:image', content: shareImage.value },
    { property: 'og:image:secure_url', content: shareImage.value },
    ...(ogCardImage.value ?
      [
        { property: 'og:image:width', content: String(OG_CARD.width) },
        { property: 'og:image:height', content: String(OG_CARD.height) },
      ] :
      []),
    { property: 'og:image:alt', content: productName.value },
    ...(isProductAvailable.value && unitPrice.value > 0 ?
      [
        { property: 'product:price:amount', content: String(unitPrice.value) },
        { property: 'product:price:currency', content: CURRENCY },
      ] :
      []),
    { name: 'twitter:title', content: title.value },
    { name: 'twitter:description', content: description.value },
    { name: 'twitter:image', content: shareImage.value },
    { name: 'twitter:image:alt', content: productName.value },
  ],
  link: [{ rel: 'canonical', href: productUrl.value }],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(productSchema.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbSchema.value) },
  ],
}));
</script>

<template>
  <UPage>
    <UPageBody class="mx-auto mt-1 max-w-6xl sm:px-6 md:mt-6 lg:px-8">
      <button
        type="button"
        class="mb-1 flex min-h-11 items-center gap-1.5 px-2 text-sm text-toned md:hidden"
        @click="goBack"
      >
        <UIcon
          name="i-lucide-arrow-left"
          class="size-4"
        />

        Voltar
      </button>

      <div class="grid gap-5 lg:grid-cols-2 lg:gap-10">
        <ProductGallery
          :slides="gallerySlides"
          :productName="productName"
        />

        <section class="flex min-w-0 flex-col gap-5 px-2 sm:px-0">
          <div>
            <!-- Крошки как на категории: компактные, видны и на мобиле -->
            <nav
              v-if="breadcrumbs.length > 1"
              aria-label="Breadcrumb"
              class="-mx-1 mb-3 flex items-center gap-1 overflow-x-auto whitespace-nowrap px-1 text-xs text-dimmed [-ms-overflow-style:none] [scrollbar-width:none] sm:text-sm [&::-webkit-scrollbar]:hidden"
            >
              <template
                v-for="(breadcrumbItem, breadcrumbIndex) in breadcrumbs"
                :key="breadcrumbItem.label"
              >
                <span
                  v-if="breadcrumbIndex === breadcrumbs.length - 1"
                  aria-current="page"
                  class="truncate text-toned"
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
                  v-if="breadcrumbIndex < breadcrumbs.length - 1"
                  name="i-lucide-chevron-right"
                  class="size-3.5 shrink-0 text-neutral-300"
                />
              </template>
            </nav>

            <ProductBadges
              :badges="product?.badges"
              class="mb-1.5"
            />

            <div class="flex items-start justify-between gap-3">
              <h1
                class="heading-title"
                v-text="product?.title"
              />

              <FavoriteToggle
                v-if="product?.id"
                :product="favoriteProduct"
                class="-mr-1.5 -mt-1"
              />
            </div>

            <p
              v-if="product?.brand_name"
              class="mt-1.5 text-sm text-muted"
              v-text="product?.brand_name"
            />

            <div
              v-if="isProductAvailable"
              class="mt-3 text-2xl price"
              v-text="formattedPrice"
            />

            <NuxtLink
              v-if="isProductAvailable && !user && welcomeCoupon"
              :to="{ name: 'entrar', query: { redirected_from: route.fullPath } }"
              class="mt-2 flex items-center gap-1.5 text-xs text-muted transition hover:text-highlighted"
            >
              <UIcon
                name="i-lucide-ticket"
                class="size-3.5 text-primary"
              />

              <span>−{{ couponLabel(welcomeCoupon) }} no primeiro pedido com conta</span>
            </NuxtLink>
          </div>

          <template v-if="isProductAvailable">
            <ProductColorPicker
              v-if="variantOptions.length > 1"
              v-model="selectedVariantId"
              :options="variantOptions"
              :isSelectedSoldOut="areAllSizesOutOfStock"
            />

            <ProductSizePicker
              v-if="sizeOptions.length"
              ref="sizePicker"
              v-model="selectedSizeId"
              :options="sizeOptions"
              :soldOutLabel="soldOutLabel"
              :color="variantOptions.length === 1 ? activeVariant?.color : null"
              :isProductSoldOut="areAllVariantsOutOfStock"
            />

            <div class="hidden space-y-3 sm:block">
              <div
                v-if="selectedSkuQuantity > 0"
                class="flex items-center gap-2"
              >
                <QuantityStepper
                  :quantity="selectedSkuQuantity"
                  :canIncrement="Boolean(selectedSkuKey) && !isIncrementDisabled"
                  :canDecrement="Boolean(selectedSkuKey)"
                  class="shrink-0"
                  @increment="increment(selectedSkuKey)"
                  @decrement="decrement(selectedSkuKey)"
                />

                <UButton
                  :to="cartTo"
                  size="xl"
                  color="primary"
                  class="flex-1 justify-center"
                >
                  Ver a escolha
                </UButton>
              </div>

              <UButton
                v-else-if="areAllSizesOutOfStock"
                :to="soldOutWhatsappHref"
                target="_blank"
                size="xl"
                color="success"
                icon="i-simple-icons-whatsapp"
                class="w-full justify-center"
              >
                Avise-me quando chegar
              </UButton>

              <UButton
                v-else
                :disabled="!selectedSizeId"
                size="xl"
                color="primary"
                class="w-full justify-center"
                @click="addProductToCart"
              >
                {{ selectedSizeId ? "Escolher" : "Escolhe um tamanho" }}
              </UButton>
            </div>

            <ProductPromise />

            <ProductDelivery :whatsappHref="whatsappHref" />
          </template>

          <div
            v-else
            class="rounded-lg bg-neutral-50 p-4"
          >
            <h2 class="heading-item">
              Produto indisponível
            </h2>

            <p class="mt-1 text-sm leading-6 text-muted">
              Este produto não está à venda no momento.
            </p>
          </div>

          <div v-if="product?.description">
            <h2 class="heading-block">
              Descrição
            </h2>

            <p
              class="mt-2 whitespace-pre-line text-sm leading-6 text-toned"
              v-text="product.description"
            />
          </div>

          <ProductShare
            :url="productUrl"
            :productName="productName"
          />
        </section>
      </div>

      <section
        v-if="recommendedProducts.length"
        class="mt-10"
      >
        <h2 class="heading-section px-2 sm:px-0">
          Também podes gostar
        </h2>

        <CatalogGrid class="mt-5">
          <ProductCard
            v-for="(recommendedProduct, recommendedIndex) in recommendedProducts"
            :key="recommendedProduct.id"
            :class="recommendedIndex >= PHONE_RECOMMENDED_LIMIT ? 'hidden md:block' : ''"
            :product="{
              id: recommendedProduct.id,
              slug: recommendedProduct.slug,
              title: recommendedProduct.title,
              brand_name: recommendedProduct.brand_name,
              price: recommendedProduct.price,
              image: recommendedProduct.images?.[0]?.url || null,
              badges: recommendedProduct.badges,
            }"
            @select="trackRecommendationSelect(recommendedProduct)"
          />
        </CatalogGrid>
      </section>

      <ProductAddedDrawer
        v-model:open="isCartDrawerOpen"
        :image="galleryImages[0]?.url || fallbackImage"
        :productName="productName"
        :summary="selectionSummary"
        :price="formattedPrice"
        :quantity="selectedSkuQuantity"
      />

      <ProductMobileBar
        v-if="isProductAvailable"
        :price="formattedMobilePrice"
        :summary="selectionSummary"
        :quantity="selectedSkuQuantity"
        :canIncrement="Boolean(selectedSkuKey) && !isIncrementDisabled"
        :isSoldOut="areAllSizesOutOfStock"
        :ctaLabel="mobileCtaLabel"
        :isCtaDisabled="!selectedSizeId && !hasSelectableSizes"
        :hasCartItems="!isEmptyCart"
        :soldOutWhatsappHref="soldOutWhatsappHref"
        @add="onMobileCtaClick"
        @increment="increment(selectedSkuKey)"
        @decrement="decrement(selectedSkuKey)"
      />
    </UPageBody>
  </UPage>
</template>
