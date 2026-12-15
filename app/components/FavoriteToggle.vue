<script setup lang="ts">
import type { FavoriteProduct } from '~/composables/useFavorites';


const props = defineProps<{
  product: FavoriteProduct
}>();

const { isFavorite, toggle } = useFavorites();

const isActive = computed(() => isFavorite(props.product.id));

// Cards render inside a NuxtLink — keep the tap from navigating
const onToggle = (clickEvent: Event) => {
  clickEvent.preventDefault();
  clickEvent.stopPropagation();
  toggle(props.product);
};
</script>

<template>
  <button
    :aria-label="isActive ? 'Remover dos favoritos' : 'Guardar nos favoritos'"
    :aria-pressed="isActive"
    type="button"
    class="relative flex size-8 shrink-0 items-center justify-center text-highlighted transition before:absolute before:-inset-1.5 before:content-[''] hover:text-muted active:scale-95"
    @click="onToggle"
  >
    <UIcon
      :name="isActive ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
      class="size-5"
    />
  </button>
</template>
