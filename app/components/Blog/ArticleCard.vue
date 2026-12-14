<script setup lang="ts">
import { BLOG_COVER_FALLBACK } from '~/constants/blog';


export type BlogArticleCardData = {
  path: string
  title?: string
  description?: string
  cover?: string
};

defineProps<{
  article: BlogArticleCardData
}>();
</script>

<template>
  <NuxtLink
    :to="article.path"
    class="group block"
  >
    <div class="aspect-[4/3] overflow-hidden rounded-lg bg-neutral-100">
      <NuxtImg
        :src="article.cover || BLOG_COVER_FALLBACK"
        :alt="article.title || ''"
        loading="lazy"
        sizes="100vw sm:50vw lg:384px"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
      />
    </div>

    <h3 class="mt-3 heading-title underline-offset-4 group-hover:underline">
      {{ article.title }}
    </h3>

    <p class="mt-1.5 line-clamp-2 text-sm leading-6 text-muted">
      {{ article.description }}
    </p>
  </NuxtLink>
</template>
