<script setup lang="ts">
import type { CategoryMenuNode } from '~/utils/categoryMenu';


const props = defineProps<{
  categories: CategoryMenuNode[]
}>();

const { isMenuOpen, closeMenu } = useAppMenu();

const route = useRoute();

watch(() => route.fullPath, closeMenu);

const categoryLinks = computed(() => [
  ...props.categories.map(category => ({
    label: category.name,
    to: { name: 'category-slug', params: { slug: category.slug } },
  })),
  { label: 'Todas as peças', to: { name: 'products' } },
]);
</script>

<template>
  <USlideover
    v-model:open="isMenuOpen"
    side="left"
    title="Categorias"
    description="Categorias da loja"
  >
    <template #content>
      <div class="flex h-full flex-col bg-white">
        <div class="flex items-center justify-between gap-3 border-b border-neutral-100 px-4 py-3">
          <NuxtLink
            :to="{ name: 'index' }"
            aria-label="Amoda - página inicial"
            class="text-highlighted"
            @click="closeMenu"
          >
            <AppLogo />
          </NuxtLink>

          <UButton
            variant="ghost"
            icon="i-heroicons-x-mark"
            aria-label="Fechar"
            @click="closeMenu"
          />
        </div>

        <nav
          aria-label="Categorias"
          class="flex-1 overflow-y-auto px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
        >
          <ul class="divide-y divide-neutral-100 border-b border-neutral-100">
            <li
              v-for="categoryLink in categoryLinks"
              :key="categoryLink.label"
            >
              <NuxtLink
                :to="categoryLink.to"
                class="heading-block flex min-h-14 items-center"
                @click="closeMenu"
              >
                {{ categoryLink.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>
      </div>
    </template>
  </USlideover>
</template>
