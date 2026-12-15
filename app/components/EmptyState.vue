<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';

// Единый пустой экран витрины: первое действие - главная кнопка, остальные - ссылки
export type EmptyStateAction = {
  label: string
  to?: RouteLocationRaw
  target?: string
  icon?: string
  onClick?: () => void
};

defineProps<{
  icon: string
  title: string
  description?: string
  actions?: EmptyStateAction[]
}>();
</script>

<template>
  <section class="flex flex-col items-center px-4 py-12 text-center sm:py-16">
    <UIcon
      :name="icon"
      class="size-8 text-dimmed"
    />

    <h2
      class="heading-section mt-5 text-balance"
      v-text="title"
    />

    <p
      v-if="description"
      class="mt-3 max-w-sm text-sm leading-6 text-muted sm:text-base"
      v-text="description"
    />

    <div
      v-if="actions?.length"
      class="mt-7 flex w-full flex-col items-center gap-4"
    >
      <UButton
        v-for="(action, index) in actions"
        :key="action.label"
        :to="action.to"
        :target="action.target"
        :icon="action.icon"
        :color="index === 0 ? 'primary' : 'neutral'"
        :variant="index === 0 ? 'solid' : 'link'"
        :size="index === 0 ? 'xl' : 'md'"
        :class="index === 0 ? 'w-full justify-center px-8 sm:w-auto' : 'px-0 underline underline-offset-4'"
        @click="action.onClick?.()"
      >
        {{ action.label }}
      </UButton>
    </div>
  </section>
</template>
