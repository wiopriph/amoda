<script setup lang="ts">
type ColorOption = {
  id: number
  color: string | null
  label: string
  isOutOfStock: boolean
};

const props = defineProps<{
  options: ColorOption[]
  // У выбранного цвета кончились все размеры: подсказываем цвета в наличии
  isSelectedSoldOut?: boolean
}>();

const selectedId = defineModel<number | null>({ required: true });

const availableOtherLabels = computed(() =>
  props.options
    .filter(option => !option.isOutOfStock && option.id !== selectedId.value)
    .map(option => option.label)
    .join(', '),
);

const selectedLabel = computed(() => props.options.find(option => option.id === selectedId.value)?.label ?? '');
</script>

<template>
  <div>
    <div class="mb-2.5 flex items-baseline gap-2">
      <div class="heading-block">
        Cor
      </div>

      <div
        class="text-sm text-muted"
        v-text="selectedLabel"
      />
    </div>

    <div class="flex flex-wrap gap-1">
      <!-- Закончившийся цвет остаётся нажимаемым: по нему можно оставить заявку -->
      <button
        v-for="option in options"
        :key="option.id"
        :aria-label="option.isOutOfStock ? `${option.label} (esgotado)` : option.label"
        :aria-pressed="selectedId === option.id"
        :title="option.label"
        type="button"
        class="relative flex size-11 items-center justify-center rounded-full"
        @click="selectedId = option.id"
      >
        <ColorSwatch
          :color="option.color"
          :size="30"
          :selected="selectedId === option.id"
          :class="option.isOutOfStock ? 'opacity-35' : ''"
        />

        <span
          v-if="option.isOutOfStock"
          class="pointer-events-none absolute h-px w-8 -rotate-45 bg-neutral-500"
        />
      </button>
    </div>

    <p
      v-if="isSelectedSoldOut && availableOtherLabels"
      class="mt-2 text-xs leading-5 text-muted"
    >
      Disponível em
      <span class="font-semibold text-highlighted">{{ availableOtherLabels }}</span>
      — toca na cor
    </p>
  </div>
</template>
