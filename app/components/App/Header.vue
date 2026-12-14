<script setup lang="ts">
import { cartCountLabel } from '~/utils/cartCountLabel';
import { buildCategoryMenu, flattenCategoryMenu, type MenuCategory } from '~/utils/categoryMenu';
import { hasTabBar } from '~/utils/tabBar';


const { data: categoryResponse } = await useFetch<MenuCategory[]>('/api/categories/list');

const menuCategories = computed(() => flattenCategoryMenu(buildCategoryMenu(categoryResponse.value || [])));

const route = useRoute();

const isActiveCategory = (slug: string) => route.name === 'category-slug' && route.params.slug === slug;

const { openMenu } = useAppMenu();

const isTabBarVisible = computed(() => hasTabBar(route.name));

const { cartCount, favoritesCount } = useNavCounters();

const { user } = useAuth();
const accountRoute = computed(() => (user.value ? { name: 'conta' } : { name: 'entrar' }));

const COUNTER_CLASS = 'absolute -right-1 -top-1 rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-bold leading-none text-white';
</script>

<template>
  <div class="sticky top-0 z-50">
    <AppAnnouncementBar />

    <UHeader
      :toggle="false"
      :ui="{ container: 'mx-auto max-w-6xl sm:px-6 lg:px-8' }"
      class="border-b border-neutral-100 bg-white backdrop-blur-none"
    >
      <template #left>
        <div class="flex items-center gap-2">
          <UButton
            variant="ghost"
            icon="i-heroicons-bars-3"
            aria-label="Menu"
            class="md:hidden"
            @click="openMenu"
          />

          <NuxtLink
            :to="{ name: 'index' }"
            aria-label="Amoda - página inicial"
            class="text-highlighted transition hover:opacity-70"
          >
            <AppLogo />
          </NuxtLink>
        </div>
      </template>

      <template #right>
        <div class="flex items-center gap-1 sm:gap-2">
          <UButton
            :to="{ name: 'search' }"
            variant="ghost"
            icon="i-lucide-search"
            aria-label="Pesquisar"
          />

          <!-- На телефоне избранное и кабинет живут в таб-баре; где его нет, избранное возвращается в шапку -->
          <UButton
            :to="{ name: 'favorites' }"
            variant="ghost"
            icon="i-heroicons-heart"
            aria-label="Favoritos"
            :class="['relative', isTabBarVisible ? 'hidden md:inline-flex' : '']"
          >
            <span
              v-if="favoritesCount"
              :aria-label="`Favoritos: ${favoritesCount}`"
              :class="COUNTER_CLASS"
            >
              {{ favoritesCount }}
            </span>
          </UButton>

          <UButton
            :to="accountRoute"
            variant="ghost"
            icon="i-lucide-user-round"
            aria-label="A minha conta"
            class="hidden md:inline-flex"
          />

          <UButton
            :to="{ name: 'cart' }"
            variant="ghost"
            icon="i-heroicons-shopping-bag"
            aria-label="Escolha"
            class="relative"
          >
            <span class="hidden sm:inline">
              Escolha
            </span>

            <span
              v-if="cartCount"
              :aria-label="cartCountLabel(cartCount)"
              :class="COUNTER_CLASS"
            >
              {{ cartCount }}
            </span>
          </UButton>
        </div>
      </template>
    </UHeader>

    <!-- h-10 входит в --app-header-offset в main.css: менять вместе -->
    <nav
      v-if="menuCategories.length"
      aria-label="Categorias"
      class="hidden h-10 items-center justify-center gap-8 border-b border-neutral-100 bg-white px-6 md:flex"
    >
      <NuxtLink
        v-for="category in menuCategories"
        :key="category.slug"
        :to="{ name: 'category-slug', params: { slug: category.slug } }"
        :aria-current="isActiveCategory(category.slug) ? 'page' : undefined"
        :class="[
          'heading-block whitespace-nowrap border-b py-1 transition-colors hover:border-neutral-900',
          isActiveCategory(category.slug) ? 'border-neutral-900' : 'border-transparent',
        ]"
      >
        {{ category.name }}
      </NuxtLink>
    </nav>

    <AppMenu :categories="menuCategories" />
  </div>
</template>
