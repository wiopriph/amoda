<script setup lang="ts">
defineProps<{
  price: string
  summary: string
  quantity: number
  canIncrement: boolean
  isSoldOut: boolean
  ctaLabel: string
  isCtaDisabled: boolean
  hasCartItems: boolean
  soldOutWhatsappHref: string
}>();

defineEmits<{
  add: []
  increment: []
  decrement: []
}>();

const CART_ROUTE = { name: 'cart' } as const;
</script>

<template>
  <div class="page-action-bar-phone fixed bottom-0 left-0 right-0 z-40 border-t border-neutral-200 bg-white px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] sm:hidden">
    <div class="mb-2 flex items-baseline justify-between gap-3 px-1">
      <div
        class="text-lg price"
        v-text="price"
      />

      <div
        v-if="summary"
        class="truncate text-xs text-muted"
        v-text="summary"
      />
    </div>

    <div class="flex items-center gap-2">
      <template v-if="quantity > 0">
        <QuantityStepper
          :quantity="quantity"
          :canIncrement="canIncrement"
          class="shrink-0"
          @increment="$emit('increment')"
          @decrement="$emit('decrement')"
        />

        <UButton
          :to="CART_ROUTE"
          size="xl"
          color="primary"
          class="flex-1 justify-center"
        >
          Ver a escolha
        </UButton>
      </template>

      <template v-else>
        <UButton
          v-if="isSoldOut"
          :to="soldOutWhatsappHref"
          target="_blank"
          size="xl"
          color="success"
          icon="i-simple-icons-whatsapp"
          class="flex-1 justify-center"
        >
          Avise-me quando chegar
        </UButton>

        <UButton
          v-else
          :disabled="isCtaDisabled"
          size="xl"
          color="primary"
          class="flex-1 justify-center"
          @click="$emit('add')"
        >
          {{ ctaLabel }}
        </UButton>

        <UButton
          v-if="hasCartItems"
          :to="CART_ROUTE"
          size="xl"
          variant="outline"
          icon="i-heroicons-shopping-bag"
          aria-label="Ver a escolha"
          square
        />
      </template>
    </div>
  </div>
</template>
