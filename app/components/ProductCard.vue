<script setup lang="ts">
import type { FavoriteProduct } from '~/composables/useFavorites';
import { colorLabel } from '#shared/constants/colors';
import { formatPrice } from '~/utils/formatPrice';
import { splitCardColors } from '~/utils/productColors';
import { smallImageUrl } from '~/utils/productImages';


// Минимум, который умеют отдавать все источники карточек:
// каталог/поиск (CatalogProductCard), избранное (FavoriteProduct), рекомендации
type ProductCardData = FavoriteProduct & {
  badges?: string[] | null
  colors?: string[] | null
};

const props = defineProps<{
  product: ProductCardData
}>();

defineEmits<{
  select: []
}>();

const cardColors = computed(() => splitCardColors(props.product.colors));

const colorsLabel = computed(() => `Cores: ${(props.product.colors ?? []).map(color => colorLabel(color)).join(', ')}`);
</script>

<template>
  <NuxtLink
    :to="{ name: 'product-slug', params: { slug: product.slug } }"
    class="group block"
    @click="$emit('select')"
  >
    <div class="relative aspect-3/4 overflow-hidden bg-neutral-100">
      <NuxtImg
        :src="smallImageUrl(product.image) || '/placeholder.webp'"
        :alt="product.title"
        loading="lazy"
        class="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
      />
    </div>

    <div class="pt-3">
      <div class="flex items-start gap-1">
        <div class="min-w-0 flex-1">
          <div class="truncate text-[13px] tracking-wide text-toned">
            {{ product.title }}
          </div>

          <div class="mt-1 flex items-baseline gap-2">
            <span class="text-sm tabular-nums text-highlighted">
              {{ formatPrice(product.price ?? 0) }}
            </span>

            <ProductBadges :badges="product.badges" />
          </div>
        </div>

        <FavoriteToggle
          :product="product"
          class="-mr-1.5 -mt-1.5"
        />
      </div>

      <div
        v-if="cardColors.visible.length"
        :aria-label="colorsLabel"
        role="img"
        class="mt-2 flex items-center gap-1.5"
      >
        <ColorSwatch
          v-for="color in cardColors.visible"
          :key="color"
          :color="color"
          :size="12"
        />

        <span
          v-if="cardColors.hiddenCount"
          class="text-[11px] leading-none text-muted"
        >
          +{{ cardColors.hiddenCount }}
        </span>
      </div>
    </div>
  </NuxtLink>
</template>
