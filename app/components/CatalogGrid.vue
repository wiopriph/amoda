<script setup lang="ts">
withDefaults(defineProps<{
  isPending?: boolean
  skeletonCount?: number
}>(), {
  isPending: false,
  skeletonCount: 8,
});
</script>

<template>
  <div class="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8 md:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
    <template v-if="isPending">
      <div
        v-for="skeletonIndex in skeletonCount"
        :key="skeletonIndex"
      >
        <USkeleton class="aspect-3/4 w-full rounded-xl" />

        <USkeleton class="mt-2.5 h-4 w-4/5" />

        <USkeleton class="mt-2 h-4 w-20" />
      </div>
    </template>

    <slot v-else />
  </div>
</template>
