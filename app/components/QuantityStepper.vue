<script setup lang="ts">
// Vue приводит незаданный булев проп к false, поэтому умолчание задано явно
withDefaults(defineProps<{
  quantity: number
  canIncrement: boolean
  canDecrement?: boolean
}>(), {
  canDecrement: true,
});

defineEmits<{
  increment: []
  decrement: []
}>();

// Высота h-10 равна кнопке UButton size="xl": счётчик стоит с ней в одну строку
const STEP_BUTTON_CLASS = 'flex h-full w-10 items-center justify-center text-highlighted transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-transparent';
</script>

<template>
  <div
    class="inline-flex h-10 items-stretch overflow-hidden rounded-lg border border-neutral-200"
    role="group"
    aria-label="Quantidade"
  >
    <button
      :class="STEP_BUTTON_CLASS"
      :disabled="!canDecrement"
      type="button"
      aria-label="Menos uma"
      @click="$emit('decrement')"
    >
      <UIcon
        name="i-lucide-minus"
        class="size-4"
      />
    </button>

    <span
      aria-live="polite"
      class="flex min-w-8 items-center justify-center text-base font-semibold tabular-nums text-highlighted"
      v-text="quantity"
    />

    <button
      :class="STEP_BUTTON_CLASS"
      :disabled="!canIncrement"
      type="button"
      aria-label="Mais uma"
      @click="$emit('increment')"
    >
      <UIcon
        name="i-lucide-plus"
        class="size-4"
      />
    </button>
  </div>
</template>
