<script setup lang="ts">
defineProps<{
  href: string
  label: string
}>();
</script>

<template>
  <a
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    class="group flex items-center gap-3 py-3"
  >
    <UIcon
      name="i-simple-icons-whatsapp"
      class="size-5 shrink-0 text-success"
    />

    <span
      class="min-w-0 flex-1 text-sm text-highlighted"
      v-text="label"
    />

    <UIcon
      name="i-lucide-chevron-right"
      class="size-4 shrink-0 text-dimmed transition group-hover:translate-x-0.5 group-hover:text-highlighted"
    />
  </a>
</template>
