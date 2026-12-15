<script setup lang="ts">
import { colorLabel } from '#shared/constants/colors';
import { lowStockText, type SizeOption } from '~/utils/productStock';


const props = defineProps<{
  options: SizeOption[]
  // Подпись справа от заголовка, когда размеров в наличии нет: "Esgotado" или "Esgotado nesta cor"
  soldOutLabel?: string | null
  // Цвет показываем здесь, только когда у товара он один и выбора цвета нет
  color?: string | null
  isProductSoldOut?: boolean
}>();

const selectedId = defineModel<number | null>({ required: true });

const selectedOption = computed(() => props.options.find(option => option.id === selectedId.value) ?? null);

const HIGHLIGHT_DURATION_MS = 1600;

const sectionRef = useTemplateRef('section');
const isHighlighted = ref(false);

let highlightTimer: ReturnType<typeof setTimeout> | null = null;

const highlight = () => {
  sectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  isHighlighted.value = true;

  if (highlightTimer) {
    clearTimeout(highlightTimer);
  }

  highlightTimer = setTimeout(() => {
    isHighlighted.value = false;
  }, HIGHLIGHT_DURATION_MS);
};

onBeforeUnmount(() => {
  if (highlightTimer) {
    clearTimeout(highlightTimer);
  }
});

defineExpose({ highlight });
</script>

<template>
  <div
    ref="section"
    :class="isHighlighted ? 'ring-2 ring-neutral-900 ring-offset-8 ring-offset-white' : ''"
    class="rounded-lg transition-shadow duration-300"
  >
    <div class="mb-2.5 flex items-center justify-between gap-3">
      <div class="heading-block">
        Tamanho
      </div>

      <span
        v-if="soldOutLabel"
        class="bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-muted"
        v-text="soldOutLabel"
      />

      <div
        v-else-if="color"
        class="flex items-center gap-1.5 text-sm text-muted"
      >
        <ColorSwatch
          :color="color"
          :size="14"
        />

        <span v-text="colorLabel(color)" />
      </div>

      <span
        v-else-if="options.length === 1"
        class="text-sm text-muted"
      >
        Tamanho único
      </span>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="option in options"
        :key="option.id"
        :disabled="option.isOutOfStock"
        :aria-pressed="selectedId === option.id"
        :class="option.isOutOfStock
          ? 'cursor-not-allowed border-dashed border-neutral-200 font-normal text-neutral-300 line-through'
          : selectedId === option.id
            ? 'border-inverted bg-inverted text-inverted'
            : 'border-neutral-200 bg-white text-highlighted hover:border-neutral-900'"
        type="button"
        class="inline-flex h-11 min-w-12 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition"
        @click="selectedId = option.id"
      >
        {{ option.label }}

        <span
          v-if="option.inCartQty > 0"
          :aria-label="`Na escolha: ${option.inCartQty}`"
          :class="selectedId === option.id ? 'bg-white text-neutral-950' : 'bg-inverted text-inverted'"
          class="min-w-4 rounded-full px-1 py-0.5 text-center text-[10px] font-bold leading-none"
        >
          {{ option.inCartQty }}
        </span>
      </button>
    </div>

    <p
      v-if="selectedOption?.isLowStock"
      class="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-highlighted"
    >
      <UIcon
        name="i-lucide-flame"
        class="size-3.5 text-primary"
      />

      {{ lowStockText(selectedOption.stock) }}
    </p>

    <p
      v-if="isProductSoldOut"
      class="mt-3 text-xs leading-5 text-muted"
    >
      Este produto esgotou. Deixa o teu contacto — avisamos quando voltar.
    </p>
  </div>
</template>
