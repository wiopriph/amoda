<script setup lang="ts">
import { ACCOUNT_NAV_ITEMS, findActiveAccountNavKey } from '~/utils/accountNav';


const route = useRoute();
const activeKey = computed(() => findActiveAccountNavKey(route.path));
</script>

<template>
  <AppShell>
    <UMain>
      <UContainer>
        <div class="mx-auto max-w-6xl pb-10 sm:px-6 lg:px-8">
          <div class="mt-2 grid gap-6 sm:mt-4 sm:gap-8">
            <nav
              aria-label="A minha conta"
              class="flex gap-6 overflow-x-auto border-b border-neutral-200 px-2 [scrollbar-width:none] sm:gap-8 sm:px-0 [&::-webkit-scrollbar]:hidden"
            >
              <NuxtLink
                v-for="navItem in ACCOUNT_NAV_ITEMS"
                :key="navItem.key"
                :to="{ name: navItem.routeName }"
                :class="activeKey === navItem.key
                  ? 'border-neutral-900 font-medium text-highlighted'
                  : 'border-transparent text-muted hover:text-highlighted'"
                :aria-current="activeKey === navItem.key ? 'page' : undefined"
                class="-mb-px shrink-0 border-b-2 py-3 text-sm transition"
              >
                {{ navItem.label }}
              </NuxtLink>
            </nav>

            <div class="min-w-0">
              <NuxtPage />
            </div>
          </div>
        </div>
      </UContainer>
    </UMain>
  </AppShell>
</template>
