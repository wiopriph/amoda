<script setup lang="ts">
import { hasTabBar } from '~/utils/tabBar';


const route = useRoute();

const isTabBarVisible = computed(() => hasTabBar(route.name));
</script>

<template>
  <UApp>
    <!-- has-tab-bar задаёт --app-tabbar-height: по нему страницы поднимают свои нижние панели -->
    <div :class="{ 'has-tab-bar': isTabBarVisible }">
      <AppHeader />

      <slot />

      <AppFooter />

      <AppTabBar v-if="isTabBarVisible" />
    </div>
  </UApp>
</template>
