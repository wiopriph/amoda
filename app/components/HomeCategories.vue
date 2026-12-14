<script setup lang="ts">
type ShowcaseCategory = {
  slug: string
  name: string
  image?: string | null
};

defineProps<{
  categories: ShowcaseCategory[]
}>();
</script>

<template>
  <!-- Один ряд: на телефоне листается вбок, с lg все категории помещаются в ширину -->
  <nav
    aria-label="Categorias da loja"
    class="-mx-2 flex snap-x gap-3 overflow-x-auto px-2 [scrollbar-width:none] sm:mx-0 sm:gap-4 sm:px-0 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:overflow-visible [&::-webkit-scrollbar]:hidden"
  >
    <NuxtLink
      v-for="category in categories"
      :key="category.slug"
      :to="{ name: 'category-slug', params: { slug: category.slug } }"
      class="group w-[27%] shrink-0 snap-start sm:w-28 lg:w-auto"
    >
      <div class="aspect-3/4 overflow-hidden rounded-xl bg-neutral-100">
        <img
          v-if="category.image"
          :src="category.image"
          :alt="category.name"
          loading="lazy"
          class="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
        >
      </div>

      <div
        class="mt-2 text-center text-xs leading-tight text-highlighted sm:text-sm"
        v-text="category.name"
      />
    </NuxtLink>
  </nav>
</template>
