<script setup lang="ts" generic="OptionValue extends string">
type ChoiceOption = {
  value: OptionValue
  label: string
  hint: string
};

defineProps<{
  options: ChoiceOption[]
  ariaLabel: string
}>();

const selectedValue = defineModel<OptionValue>({ required: true });
</script>

<template>
  <div
    :aria-label="ariaLabel"
    role="radiogroup"
    class="grid gap-3 sm:grid-cols-2"
  >
    <button
      v-for="option in options"
      :key="option.value"
      :aria-checked="selectedValue === option.value"
      :class="selectedValue === option.value ? 'border-neutral-900' : 'border-neutral-200 hover:border-neutral-400'"
      type="button"
      role="radio"
      class="flex items-start gap-3 rounded-lg border bg-white p-4 text-left transition"
      @click="selectedValue = option.value"
    >
      <span
        :class="selectedValue === option.value ? 'border-neutral-900' : 'border-neutral-300'"
        class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2"
      >
        <span
          v-if="selectedValue === option.value"
          class="size-2.5 rounded-full bg-inverted"
        />
      </span>

      <span class="min-w-0">
        <span
          class="block text-sm font-medium text-highlighted"
          v-text="option.label"
        />

        <span
          class="mt-0.5 block text-sm text-muted"
          v-text="option.hint"
        />
      </span>
    </button>
  </div>
</template>
