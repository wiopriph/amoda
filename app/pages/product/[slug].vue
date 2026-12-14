<script setup lang="ts">
import { useAnalyticsEvent } from '~/composables/useAnalyticsEvent';
import { formatPrice } from '~/utils/formatPrice';
import { getProductBadgeDotClass, getProductBadgeLabel } from '~/utils/productBadges';
import { makeGa4Item } from '~/utils/ga4';
import { CURRENCY } from '~/constants/currency';
import { cartCountLabel } from '~/utils/cartCountLabel';
import { colorLabel } from '#shared/constants/colors';
import { couponLabel, type CouponSummary } from '#shared/constants/coupons';


definePageMeta({ name: 'product-slug' });

const fallbackImage = '/placeholder.webp';

const route = useRoute();
const [
  { data: productResponse, error: productError },
  { data: officesResponse },
] = await Promise.all([
  useFetch('/api/catalog/item', {
    query: { slug: route.params.slug },
    watch: [() => route.fullPath],
  }),
  useFetch('/api/offices/list'),
]);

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
    if (!loadedProduct?.variants?.length) {
      return;
    }

    selectedVariantId.value = loadedProduct.variants[0].id;
    selectedSizeId.value = pickFirstAvailableSizeId(loadedProduct.variants[0].sizes);
  },
  { immediate: true },
);

watch(selectedVariantId, () => {
  selectedSizeId.value = pickFirstAvailableSizeId(activeVariant.value?.sizes);
});

const selectedVariantLabel = computed(() => colorLabel(activeVariant.value?.color) || '—');

// stock === null — остатки не отслеживаются, считаем доступным
const isVariantOutOfStock = (variant: any) => {
  const sizes = variant?.sizes || [];

  if (!sizes.length) {
    return false;
  }

  return sizes.every((size: any) => size.stock !== null && size.stock !== undefined && Number(size.stock) <= 0);
};

const variantOptions = computed(() =>
  variants.value.map((variant: any) => ({
    id: variant.id,
    url: variant.images?.[0]?.url || product.value?.images?.[0]?.url || fallbackImage,
    label: colorLabel(variant.color) || '—',
    isOutOfStock: isVariantOutOfStock(variant),
  })),
);

const availableOtherVariants = computed(() =>
  variantOptions.value.filter(variantOption => !variantOption.isOutOfStock && variantOption.id !== activeVariant.value?.id),
);

const areAllVariantsOutOfStock = computed(() =>
  variantOptions.value.length > 0 && variantOptions.value.every(variantOption => variantOption.isOutOfStock),
);

const galleryImages = computed(() => {
  const variantImages = activeVariant.value?.images || [];
  const productImages = product.value?.images || [];
  const images = variantImages.length ? variantImages : productImages;

  return [...images].sort((firstImage: any, secondImage: any) => (firstImage.sort ?? 0) - (secondImage.sort ?? 0));
});

const hasGalleryImages = computed(() => galleryImages.value.length > 0);


const carouselRef = useTemplateRef('carousel');
const activeImageIndex = ref(0);

const carouselSlides = computed(() => galleryImages.value.map((image: any, imageIndex: number) => ({
  url: image.url,
  alt: image.alt || `${productName.value} - foto ${imageIndex + 1}`,
  index: imageIndex,
})));

watch(
  carouselSlides,
  () => {
    activeImageIndex.value = 0;
    carouselRef.value?.emblaApi?.scrollTo(0);
  },
  { flush: 'post' },
);

function setActiveImage(index: number) {
  activeImageIndex.value = index;
}

function selectImage(index: number) {
  activeImageIndex.value = index;
  carouselRef.value?.emblaApi?.scrollTo(index);
}

const isLightboxOpen = ref(false);

function openLightbox() {
  if (hasGalleryImages.value) {
    isLightboxOpen.value = true;
  }
}


const unitPrice = computed(() => activeVariant.value?.price ?? product.value?.price ?? 0);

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

const sizeOptions = computed(() =>
  (activeVariant.value?.sizes || []).map((size: any) => {
    const currentProduct = product.value;
    const selectedVariant = activeVariant.value;
    const inCartQty = currentProduct?.id && selectedVariant?.id ? getQty(currentProduct.id, selectedVariant.id, size.id) : 0;

    // stock === null means stock is not tracked for this size — treat as available
    const hasStockInfo = size.stock !== null && size.stock !== undefined;
    const stock = Number(size.stock ?? 0);

    return {
      id: size.id,
      label: size.size,
      stock,
      hasStockInfo,
      isOutOfStock: hasStockInfo && stock <= 0,
      isLowStock: hasStockInfo && stock > 0 && stock <= 2,
      inCartQty,
    };
  }),
);

function pickFirstAvailableSizeId(sizes: any[] | undefined | null) {
  if (!sizes?.length) {
    return null;
  }

  const available = sizes.find((size: any) => size.stock === null || size.stock === undefined || Number(size.stock) > 0);

  return available?.id ?? null;
}

const lowStockText = (stock: number) => stock === 1 ? 'Só resta 1' : `Só restam ${stock}`;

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

const sizeSectionRef = useTemplateRef('sizeSection');
const isSizeSectionHighlighted = ref(false);

let sizeHighlightTimer: ReturnType<typeof setTimeout> | null = null;

function scrollToSizeSection() {
  sizeSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  isSizeSectionHighlighted.value = true;

  if (sizeHighlightTimer) {
    clearTimeout(sizeHighlightTimer);
  }

  sizeHighlightTimer = setTimeout(() => {
    isSizeSectionHighlighted.value = false;
  }, 1600);
}

const areAllSizesOutOfStock = computed(() =>
  sizeOptions.value.length > 0 && sizeOptions.value.every(sizeOption => sizeOption.isOutOfStock),
);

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
    scrollToSizeSection();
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

const openCartDrawer = () => {
  isCartDrawerOpen.value = true;
};

const closeCartDrawer = () => {
  isCartDrawerOpen.value = false;
};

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
  openCartDrawer();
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
          brand: currentProduct.brand_name,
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
const deliveryWhatsappHref = makeWhatsappHref(() => `Olá! Quero saber o custo e o prazo de entrega para: ${productUrl.value}`);

// Единственный пункт примерки — для блока «Entrega e levantamento»
const mainOffice = computed(() => officesResponse.value?.items?.[0] || null);

// Тихая подсказка гостю под ценой: welcome-купон ждёт после входа (ключ общий с CouponLine)
const { user } = useAuth();
const { data: welcomeCoupon } = await useFetch<CouponSummary | null>('/api/coupons/welcome', {
  key: 'coupon-welcome',
  server: false,
  immediate: !user.value,
  default: () => null,
});

const shareText = computed(() => productName.value ? `Vê ${productName.value} na Amoda` : 'Vê este produto na Amoda');

const encodedProductUrl = computed(() => encodeURIComponent(productUrl.value));
const encodedShareText = computed(() => encodeURIComponent(shareText.value));

const socialShareLinks = computed(() => [
  {
    ariaLabel: 'Partilhar no WhatsApp',
    icon: 'i-simple-icons-whatsapp',
    to: `https://wa.me/?text=${encodeURIComponent(`${shareText.value} ${productUrl.value}`)}`,
  },
  {
    ariaLabel: 'Partilhar no Facebook',
    icon: 'i-simple-icons-facebook',
    to: `https://www.facebook.com/sharer/sharer.php?u=${encodedProductUrl.value}`,
  },
  {
    ariaLabel: 'Partilhar no X',
    icon: 'i-simple-icons-x',
    to: `https://twitter.com/intent/tweet?url=${encodedProductUrl.value}&text=${encodedShareText.value}`,
  },
]);

const toast = useToast();

const copyProductLink = async () => {
  if (!import.meta.client) {
    return;
  }

  try {
    await navigator.clipboard.writeText(productUrl.value);

    toast.add({
      title: 'Link copiado',
      color: 'success',
    });
  } catch {
    toast.add({
      title: 'Não foi possível copiar',
      description: 'Copie o link pela barra do navegador.',
      color: 'error',
    });
  }
};


const title = computed(() => `${product.value?.title || ''} | Amoda`);

// Короткая мета под лимит сниппета (~160 симв.) — полное описание остаётся на странице
const description = computed(() => {
  const price = unitPrice.value > 0 ? ` por ${formatPrice(unitPrice.value)}` : '';

  return `${productName.value}${price} na Amoda • Entrega em Luanda • Experimenta antes de pagar e leva só se gostares.`;
});
const seoImage = computed(() => galleryImages.value?.[0]?.url || fallbackImage);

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
    schema.offers.price = activeVariant.value?.price ?? product.value?.price ?? 0;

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
    { property: 'og:image', content: seoImage.value },
    { property: 'og:image:secure_url', content: seoImage.value },
    { property: 'og:image:alt', content: productName.value },
    ...(isProductAvailable.value && unitPrice.value > 0 ?
      [
        { property: 'product:price:amount', content: String(unitPrice.value) },
        { property: 'product:price:currency', content: CURRENCY },
      ] :
      []),
    { name: 'twitter:title', content: title.value },
    { name: 'twitter:description', content: description.value },
    { name: 'twitter:image', content: seoImage.value },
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
    <UPageBody class="mx-auto max-w-6xl pb-32 sm:px-6 sm:pb-0 lg:px-8">
      <div class="grid lg:grid-cols-2 gap-3">
        <section class="w-full min-w-0">
          <div class="relative overflow-hidden rounded-3xl bg-gray-50">
            <UCarousel
              v-if="hasGalleryImages"
              v-slot="{ item: slide }"
              ref="carousel"
              :items="carouselSlides"
              :arrows="carouselSlides.length > 1"
              :prev="{ color: 'neutral', variant: 'soft', size: 'lg' }"
              :next="{ color: 'neutral', variant: 'soft', size: 'lg' }"
              :ui="{
                container: 'flex w-full ms-0',
                item: 'basis-full shrink-0 ps-0'
              }"
              fade
              loop
              class="w-full overflow-hidden"
              @select="setActiveImage"
            >
              <div
                class="aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-gray-50"
                @click="openLightbox"
              >
                <NuxtImg
                  :src="slide.url"
                  :alt="slide.alt"
                  class="h-full w-full object-cover"
                />
              </div>
            </UCarousel>

            <div
              v-else
              class="aspect-[4/5] w-full overflow-hidden bg-gray-50"
            >
              <NuxtImg
                :alt="`${productName} - imagem`"
                :src="fallbackImage"
                class="h-full w-full object-cover"
              />
            </div>

            <div
              v-if="hasGalleryImages && carouselSlides.length > 1"
              class="absolute bottom-3 right-3 rounded-full bg-black/40 px-2 py-1 text-xs font-semibold text-white backdrop-blur"
            >
              {{ activeImageIndex + 1 }} / {{ carouselSlides.length }}
            </div>

            <!-- Точки-навигация по фото на мобиле (миниатюры — только с md:) -->
            <div
              v-if="hasGalleryImages && carouselSlides.length > 1"
              class="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 md:hidden"
            >
              <button
                v-for="dotSlide in carouselSlides"
                :key="dotSlide.index"
                :aria-label="`Foto ${dotSlide.index + 1}`"
                :class="activeImageIndex === dotSlide.index ? 'w-5 bg-primary' : 'w-1.5 bg-white/70 ring-1 ring-black/10'"
                type="button"
                class="h-1.5 rounded-full transition-all"
                @click.stop="selectImage(dotSlide.index)"
              />
            </div>

            <div
              v-if="product?.badges?.length"
              class="absolute left-3 top-3 z-10 flex flex-wrap gap-1"
            >
              <span
                v-for="badge in product.badges"
                :key="badge"
                class="flex items-center gap-1 rounded-full bg-black/40 px-2 py-1 backdrop-blur"
              >
                <span
                  :class="getProductBadgeDotClass(badge)"
                  class="size-1.5 rounded-full"
                />

                <span class="text-[9px] font-bold tracking-wide text-white">
                  {{ getProductBadgeLabel(badge) }}
                </span>
              </span>
            </div>

            <FavoriteToggle
              v-if="product?.id"
              :product="favoriteProduct"
              class="absolute right-3 top-3 z-10"
            />
          </div>

          <ProductGalleryLightbox
            v-model:open="isLightboxOpen"
            :images="carouselSlides"
            :startIndex="activeImageIndex"
            @select="selectImage"
          />

          <div
            v-if="hasGalleryImages && carouselSlides.length > 1"
            class="mt-3 hidden gap-2 overflow-x-auto md:flex"
          >
            <button
              v-for="(thumbnail, thumbnailIndex) in carouselSlides"
              :key="thumbnail.index"
              :class="activeImageIndex === thumbnailIndex
                ? 'border-primary opacity-100 ring-1 ring-primary'
                : 'border-gray-200 opacity-50 hover:opacity-100'"
              type="button"
              class="size-14 flex-none overflow-hidden rounded-xl border transition"
              @click="selectImage(thumbnailIndex)"
            >
              <NuxtImg
                :src="thumbnail.url"
                :alt="thumbnail.alt"
                class="h-full w-full object-cover"
                loading="lazy"
              />
            </button>
          </div>
        </section>

        <section class="flex min-w-0 flex-col gap-5 px-2">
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
                  class="truncate font-semibold text-highlighted"
                  v-text="breadcrumbItem.label"
                />

                <NuxtLink
                  v-else
                  :to="breadcrumbItem.to"
                  class="transition hover:text-primary"
                >
                  {{ breadcrumbItem.label }}
                </NuxtLink>

                <UIcon
                  v-if="breadcrumbIndex < breadcrumbs.length - 1"
                  name="i-lucide-chevron-right"
                  class="size-3.5 shrink-0 text-gray-300"
                />
              </template>
            </nav>

            <h1
              class="text-lg font-medium leading-snug text-highlighted sm:text-xl"
              v-text="product?.title"
            />

            <p
              v-if="product?.brand_name"
              class="mt-1.5 text-sm text-muted"
              v-text="product?.brand_name"
            />

            <div
              v-if="isProductAvailable"
              class="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1"
            >
              <span
                class="text-2xl font-extrabold text-highlighted"
                v-text="formattedPrice"
              />

              <span
                v-if="selectionSummary"
                class="text-sm text-muted"
                v-text="selectionSummary"
              />
            </div>

            <NuxtLink
              v-if="isProductAvailable && !user && welcomeCoupon"
              :to="{ name: 'entrar', query: { redirected_from: route.fullPath } }"
              class="mt-1.5 inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-primary"
            >
              <UIcon
                name="i-lucide-ticket"
                class="size-3.5 text-primary"
              />

              <span>−{{ couponLabel(welcomeCoupon) }} no primeiro pedido com conta</span>
            </NuxtLink>

            <div
              v-if="!isProductAvailable"
              class="mt-4 inline-flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm font-bold text-toned"
            >
              <UIcon
                name="i-lucide-package-x"
                class="size-4 text-muted"
              />

              <span>Não está à venda</span>
            </div>
          </div>

          <UCard v-if="isProductAvailable">
            <div>
              <div
                v-if="variantOptions.length > 1"
                class="mb-3"
              >
                <div class="mb-2 flex items-center justify-between gap-3">
                  <div class="text-sm font-semibold text-highlighted">
                    Cor
                  </div>

                  <div class="flex items-center gap-1.5 text-sm text-muted">
                    <ColorSwatch
                      v-if="activeVariant?.color"
                      :color="activeVariant.color"
                      :size="16"
                    />

                    <span v-text="selectedVariantLabel" />
                  </div>
                </div>

                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="variantOption in variantOptions"
                    :key="variantOption.id"
                    :class="selectedVariantId === variantOption.id
                      ? 'border-primary ring-2 ring-primary/30'
                      : 'border-gray-200 hover:border-primary/50'"
                    type="button"
                    class="relative h-[72px] w-14 overflow-hidden rounded-xl border transition"
                    @click="selectedVariantId = variantOption.id"
                  >
                    <NuxtImg
                      :src="variantOption.url"
                      :alt="`${productName} - cor ${variantOption.label}`"
                      :class="variantOption.isOutOfStock ? 'opacity-50 grayscale-[35%]' : ''"
                      class="h-full w-full object-cover"
                      loading="lazy"
                    />

                    <span
                      v-if="variantOption.isOutOfStock && selectedVariantId === variantOption.id"
                      class="absolute inset-0 flex items-center justify-center"
                    >
                      <span class="rounded-full bg-black/55 px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-white">
                        ESGOTADO
                      </span>
                    </span>
                  </button>
                </div>

                <p
                  v-if="areAllSizesOutOfStock && availableOtherVariants.length"
                  class="mt-2 text-xs leading-5 text-muted"
                >
                  Disponível em
                  <span class="font-semibold text-highlighted">{{ availableOtherVariants.map(variantOption => variantOption.label).join(', ') }}</span>
                  — toca na cor
                </p>
              </div>

              <div
                v-if="sizeOptions.length"
                ref="sizeSection"
                :class="isSizeSectionHighlighted ? 'ring-2 ring-primary ring-offset-4 ring-offset-white' : ''"
                class="rounded-xl transition-shadow duration-300"
              >
                <div class="mb-2 flex items-center justify-between gap-3">
                  <div class="text-sm font-semibold text-highlighted">
                    Tamanho
                  </div>

                  <span
                    v-if="areAllSizesOutOfStock"
                    class="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-muted"
                  >
                    {{ variantOptions.length > 1 && !areAllVariantsOutOfStock ? 'Esgotado nesta cor' : 'Esgotado' }}
                  </span>

                  <div
                    v-else-if="variantOptions.length === 1 && activeVariant?.color"
                    class="flex items-center gap-1.5 text-sm text-muted"
                  >
                    <ColorSwatch
                      :color="activeVariant.color"
                      :size="16"
                    />

                    <span v-text="selectedVariantLabel" />
                  </div>

                  <span
                    v-else-if="sizeOptions.length === 1"
                    class="text-sm text-muted"
                  >
                    Tamanho único
                  </span>
                </div>

                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="sizeOption in sizeOptions"
                    :key="sizeOption.id"
                    :disabled="sizeOption.isOutOfStock"
                    :class="sizeOption.isOutOfStock
                      ? 'cursor-not-allowed border-dashed border-gray-200 bg-transparent font-normal text-gray-300'
                      : selectedSizeId === sizeOption.id
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-gray-200 bg-white hover:border-primary/50'"
                    type="button"
                    class="inline-flex min-w-12 items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition"
                    @click="selectedSizeId = sizeOption.id"
                  >
                    {{ sizeOption.label }}

                    <UBadge
                      v-if="sizeOption.inCartQty > 0"
                      :label="String(sizeOption.inCartQty)"
                      size="xs"
                      variant="solid"
                    />
                  </button>
                </div>

                <p
                  v-if="selectedSizeOption?.isLowStock"
                  class="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-600"
                >
                  <UIcon
                    name="i-lucide-flame"
                    class="size-3.5"
                  />

                  {{ lowStockText(selectedSizeOption.stock) }}
                </p>

                <p
                  v-if="areAllVariantsOutOfStock"
                  class="mt-3 text-xs leading-5 text-muted"
                >
                  Este produto esgotou. Deixa o teu contacto — avisamos quando voltar.
                </p>
              </div>

              <div class="hidden space-y-3 sm:block mt-3">
                <div
                  v-if="selectedSkuQuantity > 0"
                  class="space-y-3"
                >
                  <div class="flex items-center gap-3 rounded-2xl bg-gray-50 p-3">
                    <UButton
                      :disabled="!selectedSkuKey"
                      variant="outline"
                      @click="decrement(selectedSkuKey)"
                    >
                      −
                    </UButton>

                    <div class="flex-1 text-center">
                      <div class="text-xs text-muted">
                        Na escolha
                      </div>

                      <div
                        class="text-xl font-bold text-highlighted"
                        v-text="selectedSkuQuantity"
                      />
                    </div>

                    <UButton
                      :disabled="!selectedSkuKey || isIncrementDisabled"
                      variant="outline"
                      @click="increment(selectedSkuKey)"
                    >
                      +
                    </UButton>
                  </div>

                  <UButton
                    :to="cartTo"
                    size="xl"
                    color="primary"
                    class="w-full justify-center"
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
            </div>
          </UCard>

          <UCard
            v-else
            class="border-gray-200 bg-gray-50"
          >
            <div>
              <h2 class="text-base font-bold text-highlighted">
                Produto indisponível
              </h2>

              <p class="mt-1 text-sm leading-6 text-muted">
                Este produto não está à venda no momento.
              </p>
            </div>
          </UCard>

          <div
            v-if="isProductAvailable"
            class="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium text-toned"
          >
            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-wallet"
                class="size-4 text-primary"
              />

              <span>Sem pagamento online</span>
            </div>

            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-shirt"
                class="size-4 text-primary"
              />

              <span>Experimenta primeiro</span>
            </div>

            <div class="flex items-center gap-2">
              <UIcon
                name="i-simple-icons-whatsapp"
                class="size-4 text-primary"
              />

              <span>Decides na hora</span>
            </div>
          </div>

          <div
            v-if="isProductAvailable"
            class="rounded-2xl border border-gray-100"
          >
            <div class="divide-y divide-gray-100">
              <div
                v-if="mainOffice"
                class="flex items-start gap-3 p-3.5"
              >
                <div class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <UIcon
                    name="i-lucide-map-pin"
                    class="size-4.5"
                  />
                </div>

                <div class="min-w-0">
                  <div class="text-sm font-semibold text-highlighted">
                    Showroom Amoda
                  </div>

                  <div class="mt-0.5 text-xs leading-5 text-muted">
                    {{ mainOffice.address || mainOffice.name }} · levantamento grátis
                  </div>
                </div>
              </div>

              <div class="flex items-start gap-3 p-3.5">
                <div class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <UIcon
                    name="i-lucide-truck"
                    class="size-4.5"
                  />
                </div>

                <div class="min-w-0">
                  <div class="text-sm font-semibold text-highlighted">
                    Entrega em Luanda
                  </div>

                  <div class="mt-0.5 text-xs leading-5 text-muted">
                    Taxa conforme a localização, no horário combinado
                  </div>
                </div>
              </div>

              <div class="flex items-start gap-3 p-3.5">
                <div class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <UIcon
                    name="i-lucide-package"
                    class="size-4.5"
                  />
                </div>

                <div class="min-w-0">
                  <div class="text-sm font-semibold text-highlighted">
                    Envios para as províncias
                  </div>

                  <div class="mt-0.5 text-xs leading-5 text-muted">
                    Com comprovativo de envio
                  </div>
                </div>
              </div>
            </div>

            <div class="border-t border-gray-100 p-3">
              <UButton
                :to="deliveryWhatsappHref"
                target="_blank"
                color="success"
                variant="soft"
                icon="i-simple-icons-whatsapp"
                class="w-full justify-center"
              >
                Pergunta o custo e o prazo
              </UButton>
            </div>
          </div>

          <div v-if="product?.description">
            <h2 class="text-base font-bold text-highlighted">
              Descrição
            </h2>

            <p
              class="mt-2 text-sm leading-7 text-toned"
              v-text="product.description"
            />
          </div>

          <div>
            <h2 class="text-base font-bold text-highlighted">
              Partilhar
            </h2>

            <div class="mt-3 flex items-center gap-2">
              <UButton
                v-for="shareLink in socialShareLinks"
                :key="shareLink.icon"
                :to="shareLink.to"
                :aria-label="shareLink.ariaLabel"
                :icon="shareLink.icon"
                color="neutral"
                variant="outline"
                size="sm"
                target="_blank"
                rel="noopener noreferrer"
                class="size-10 justify-center rounded-full text-toned hover:border-primary/40 hover:text-primary"
              />

              <UButton
                aria-label="Copiar link do produto"
                icon="i-lucide-copy"
                color="neutral"
                variant="outline"
                size="sm"
                class="size-10 justify-center rounded-full text-toned hover:border-primary/40 hover:text-primary"
                @click="copyProductLink"
              />
            </div>
          </div>
        </section>
      </div>

      <section
        v-if="recommendedProducts.length"
        class="mt-10"
      >
        <h2 class="text-2xl font-black tracking-tight text-highlighted">
          Também podes gostar
        </h2>

        <UBlogPosts
          class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-y-4"
        >
          <ProductCard
            v-for="recommendedProduct in recommendedProducts"
            :key="recommendedProduct.id"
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
        </UBlogPosts>
      </section>

      <UDrawer
        v-model:open="isCartDrawerOpen"
        :ui="{
          container: 'mx-auto max-w-6xl gap-3 sm:px-6 lg:px-8',
          body: 'p-0'
        }"
        title=" "
      >
        <span class="hidden" />

        <template #header>
          <div class="flex items-start justify-between gap-3">
            <div>
              <div class="text-sm font-semibold">
                Adicionado à escolha
              </div>

              <div
                class="text-xs text-muted"
                v-text="cartCountLabel(selectedSkuQuantity)"
              />
            </div>

            <UButton
              color="neutral"
              variant="ghost"
              icon="i-lucide-x"
              @click="closeCartDrawer"
            />
          </div>
        </template>

        <template #body>
          <div>
            <div class="flex gap-3">
              <div class="size-16 shrink-0 overflow-hidden rounded-xl bg-gray-50">
                <NuxtImg
                  :src="galleryImages[0]?.url || fallbackImage"
                  :alt="productName"
                  class="h-full w-full object-cover"
                />
              </div>

              <div class="min-w-0 flex-1">
                <div
                  class="line-clamp-2 text-sm font-semibold"
                  v-text="productName"
                />

                <div
                  v-if="selectionSummary"
                  class="mt-0.5 truncate text-xs text-muted"
                  v-text="selectionSummary"
                />

                <div
                  class="mt-1 text-sm font-bold text-primary"
                  v-text="formattedPrice"
                />
              </div>
            </div>

            <div class="mt-4 grid gap-2">
              <UButton
                :to="cartTo"
                size="xl"
                color="primary"
                class="w-full justify-center"
                @click="closeCartDrawer"
              >
                Ver a escolha
              </UButton>

              <UButton
                size="xl"
                color="neutral"
                variant="outline"
                class="w-full justify-center"
                @click="closeCartDrawer"
              >
                Continuar
              </UButton>
            </div>
          </div>
        </template>
      </UDrawer>

      <div
        v-if="isProductAvailable"
        class="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white p-3 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] sm:hidden"
      >
        <div class="mx-auto max-w-(--ui-container) px-1">
          <div class="mb-2 flex items-baseline justify-between gap-3">
            <div
              class="text-lg font-extrabold text-highlighted"
              v-text="formattedMobilePrice"
            />

            <div
              v-if="selectionSummary"
              class="truncate text-xs text-muted"
              v-text="selectionSummary"
            />
          </div>

          <div class="flex items-center gap-2">
            <template v-if="selectedSkuQuantity > 0">
              <UButton
                :disabled="!selectedSkuKey"
                size="xl"
                variant="outline"
                @click="decrement(selectedSkuKey)"
              >
                −
              </UButton>

              <div
                class="min-w-0 flex-1 text-center text-base font-bold"
                v-text="selectedSkuQuantity"
              />

              <UButton
                :disabled="!selectedSkuKey || isIncrementDisabled"
                size="xl"
                variant="outline"
                @click="increment(selectedSkuKey)"
              >
                +
              </UButton>

              <UButton
                :to="cartTo"
                size="xl"
                color="primary"
              >
                Ver a escolha
              </UButton>
            </template>

            <template v-else>
              <UButton
                v-if="areAllSizesOutOfStock"
                :to="soldOutWhatsappHref"
                target="_blank"
                size="xl"
                color="success"
                icon="i-simple-icons-whatsapp"
                class="flex-1 justify-center"
              >
                Avise-me quando chegar
              </UButton>

              <UButton
                v-else
                :disabled="!selectedSizeId && !hasSelectableSizes"
                size="xl"
                color="primary"
                class="flex-1 justify-center"
                @click="onMobileCtaClick"
              >
                {{ mobileCtaLabel }}
              </UButton>

              <UButton
                v-if="!isEmptyCart"
                :to="cartTo"
                size="xl"
                variant="outline"
              >
                Ver a escolha
              </UButton>
            </template>
          </div>
        </div>
      </div>
    </UPageBody>

    <WhatsappButton
      :to="whatsappHref"
      :raised="isProductAvailable"
      aria-label="Perguntar sobre este produto no WhatsApp"
    />
  </UPage>
</template>
