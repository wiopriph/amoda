<script setup lang="ts">
import { getProductBadgeLabel } from '~/utils/productBadges';


defineProps<{
  badges?: string[] | null
}>();
</script>

<template>
  <span
    v-if="badges?.length"
    class="flex flex-wrap gap-x-2"
  >
    <span
      v-for="badge in badges"
      :key="badge"
      class="text-[10px] font-medium uppercase tracking-[0.14em] text-muted"
    >
      {{ getProductBadgeLabel(badge) }}
    </span>
  </span>
</template>
