<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';
import { cartCountLabel } from '~/utils/cartCountLabel';
import { activeTabKey, type TabKey } from '~/utils/tabBar';


type TabItem = {
  key: TabKey
  label: string
  icon: string
  to: RouteLocationRaw
  badge?: number
  badgeLabel?: string
};

const route = useRoute();

const { count: cartCount } = useCart();
const { count: favoritesCount } = useFavorites();
const { user } = useAuth();

const tabs = computed<TabItem[]>(() => [
  {
    key: 'home',
    label: 'Início',
    icon: 'i-lucide-house',
    to: { name: 'index' },
  },
  {
    key: 'catalog',
    label: 'Loja',
    icon: 'i-lucide-layout-grid',
    to: { name: 'products' },
  },
  {
    key: 'favorites',
    label: 'Favoritos',
    icon: 'i-heroicons-heart',
    to: { name: 'favorites' },
    badge: favoritesCount.value,
    badgeLabel: `Favoritos: ${favoritesCount.value}`,
  },
  {
    key: 'cart',
    label: 'Escolha',
    icon: 'i-heroicons-shopping-bag',
    to: { name: 'cart' },
    badge: cartCount.value,
    badgeLabel: cartCountLabel(cartCount.value),
  },
  {
    key: 'account',
    label: 'Conta',
    icon: 'i-lucide-user-round',
    to: { name: user.value ? 'conta' : 'entrar' },
  },
]);

const activeKey = computed(() => activeTabKey(route.name));
</script>

<template>
  <!-- Высота h-14 входит в --app-tabbar-height в main.css: менять вместе -->
  <nav
    aria-label="Navegação principal"
    class="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
  >
    <ul class="mx-auto grid h-14 max-w-md grid-cols-5">
      <li
        v-for="tab in tabs"
        :key="tab.key"
      >
        <ULink
          raw
          :to="tab.to"
          :aria-current="activeKey === tab.key ? 'page' : undefined"
          :class="[
            'flex size-full flex-col items-center justify-center gap-1 text-[11px] leading-none transition-colors',
            activeKey === tab.key ? 'font-semibold text-highlighted' : 'text-muted',
          ]"
        >
          <span class="relative">
            <UIcon
              :name="tab.icon"
              class="block size-5.5"
            />

            <span
              v-if="tab.badge"
              :aria-label="tab.badgeLabel"
              class="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-primary px-1 py-0.5 text-center text-[10px] font-bold leading-none text-white"
            >
              {{ tab.badge }}
            </span>
          </span>

          {{ tab.label }}
        </ULink>
      </li>
    </ul>
  </nav>
</template>
