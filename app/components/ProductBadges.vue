<script setup lang="ts">
import { getProductBadgeDotClass, getProductBadgeLabel } from '~/utils/productBadges';


defineProps<{
  badges?: string[] | null
}>();
</script>

<template>
  <div
    v-if="badges?.length"
    class="flex flex-wrap gap-1"
  >
    <span
      v-for="badge in badges"
      :key="badge"
      class="flex items-center gap-1 rounded-full bg-black/40 px-2 py-1 backdrop-blur"
    >
      <span
        :class="getProductBadgeDotClass(badge)"
        class="size-1.5 rounded-full"
      />

      <span class="text-[9px] font-bold tracking-wide text-white">
        {{ getProductBadgeLabel(badge) }}
      </span>
    </span>
  </div>
</template>
