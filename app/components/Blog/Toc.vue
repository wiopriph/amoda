<script setup lang="ts">
defineProps<{
  links: { id: string, text: string }[]
}>();
</script>

<template>
  <ul class="space-y-2.5 text-sm">
    <li
      v-for="link in links"
      :key="link.id"
    >
      <a
        :href="`#${link.id}`"
        class="block leading-5 text-muted transition hover:text-highlighted"
      >
        {{ link.text }}
      </a>
    </li>
  </ul>
</template>
