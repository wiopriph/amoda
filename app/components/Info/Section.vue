<script setup lang="ts">
defineProps<{
  title: string
  lead?: string
}>();
</script>

<template>
  <section>
    <h2
      class="heading-section"
      v-text="title"
    />

    <p
      v-if="lead"
      class="mt-2 text-sm leading-6 text-muted sm:text-base"
      v-text="lead"
    />

    <div class="mt-5">
      <slot />
    </div>
  </section>
</template>
