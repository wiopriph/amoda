<script setup lang="ts">
import type { CategoryNavigationResponse } from '~~/server/api/catalog/category-navigation.get';


defineProps<{
  navigation: CategoryNavigationResponse
}>();
</script>

<template>
  <nav
    v-if="navigation.items.length"
    aria-label="Navegação de categorias"
  >
    <div class="-mx-4 flex gap-2 overflow-x-auto px-4 [-ms-overflow-style:none] [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
      <template
        v-for="item in navigation.items"
        :key="item.slug"
      >
        <span
          v-if="item.active"
          aria-current="page"
          class="shrink-0 rounded-full border border-inverted bg-inverted px-4 py-2 text-sm font-medium text-inverted"
        >
          {{ item.name }}
        </span>

        <NuxtLink
          v-else
          :to="{ name: 'category-slug', params: { slug: item.slug } }"
          class="shrink-0 rounded-full border border-neutral-200 px-4 py-2 text-sm text-toned transition hover:border-neutral-900 hover:text-highlighted"
        >
          {{ item.name }}
        </NuxtLink>
      </template>
    </div>
  </nav>
</template>
