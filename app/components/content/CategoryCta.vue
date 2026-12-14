<script setup lang="ts">
import { formatPrice } from '~/utils/formatPrice';
import type { BlogCategoryPreview } from '#shared/types/blog';


// ::category-cta{path="/category/vestidos-longos"} — карточка категории в статье блога
const props = defineProps<{
  path: string
}>();

const slug = computed(() => String(props.path || '').replace(/\/+$/, '')
  .split('/')
  .pop() || '');

// Блок не должен ломать статью: при ошибке/пустой категории просто не рендерится
const { data: preview } = await useFetch<BlogCategoryPreview>('/api/blog/category-preview', {
  key: `blog-category-cta-${slug.value}`,
  query: { slug, limit: 4 },
});

const isVisible = computed(() => Boolean(preview.value?.items?.length));

const previewImages = computed(() =>
  (preview.value?.items || [])
    .map(item => ({ slug: item.slug, image: item.image, title: item.title }))
    .filter(item => item.image)
    .slice(0, 4),
);

const priceRangeLabel = computed(() => {
  const { priceMin, priceMax } = preview.value || {};

  if (!priceMin) {
    return null;
  }

  if (!priceMax || priceMax === priceMin) {
    return formatPrice(priceMin);
  }

  return `${formatPrice(priceMin)} – ${formatPrice(priceMax)}`;
});
</script>

<template>
  <div
    v-if="isVisible"
    class="not-prose my-10 border-y border-neutral-100 py-5"
  >
    <div class="flex items-end justify-between gap-4">
      <div class="min-w-0">
        <h3 class="heading-title">
          {{ preview!.category.name }}
        </h3>

        <p
          v-if="priceRangeLabel"
          class="mt-0.5 text-sm text-muted"
        >
          {{ priceRangeLabel }}
        </p>
      </div>

      <NuxtLink
        :to="`/category/${preview!.category.slug}`"
        class="group inline-flex shrink-0 items-center gap-1 text-sm font-medium text-highlighted underline-offset-4 hover:underline"
      >
        Ver todos

        <UIcon
          name="i-lucide-arrow-right"
          class="size-4 transition group-hover:translate-x-0.5"
        />
      </NuxtLink>
    </div>

    <div
      v-if="previewImages.length"
      class="mt-4 grid grid-cols-4 gap-2 sm:gap-3"
    >
      <NuxtLink
        v-for="previewImage in previewImages"
        :key="previewImage.slug"
        :to="{ name: 'product-slug', params: { slug: previewImage.slug } }"
        class="group block overflow-hidden rounded-lg bg-neutral-100"
      >
        <NuxtImg
          :src="previewImage.image!"
          :alt="previewImage.title"
          loading="lazy"
          class="aspect-[3/4] w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
        />
      </NuxtLink>
    </div>
  </div>
</template>
