<script setup lang="ts">
import { cartCountLabel } from '~/utils/cartCountLabel';


defineProps<{
  image: string
  productName: string
  summary: string
  price: string
  quantity: number
}>();

const isOpen = defineModel<boolean>('open', { required: true });

const close = () => {
  isOpen.value = false;
};
</script>

<template>
  <UDrawer
    v-model:open="isOpen"
    :ui="{
      container: 'mx-auto max-w-6xl gap-3 sm:px-6 lg:px-8',
      body: 'p-0'
    }"
    title=" "
  >
    <span class="hidden" />

    <template #header>
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="text-sm font-semibold">
            Adicionado à escolha
          </div>

          <div
            class="text-xs text-muted"
            v-text="cartCountLabel(quantity)"
          />
        </div>

        <UButton
          variant="ghost"
          icon="i-lucide-x"
          aria-label="Fechar"
          @click="close"
        />
      </div>
    </template>

    <template #body>
      <div>
        <div class="flex gap-3">
          <div class="h-20 w-15 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
            <NuxtImg
              :src="image"
              :alt="productName"
              class="h-full w-full object-cover object-top"
            />
          </div>

          <div class="min-w-0 flex-1">
            <div
              class="line-clamp-2 text-sm text-highlighted"
              v-text="productName"
            />

            <div
              v-if="summary"
              class="mt-0.5 truncate text-xs text-muted"
              v-text="summary"
            />

            <div
              class="mt-1 text-sm price"
              v-text="price"
            />
          </div>
        </div>

        <div class="mt-4 grid gap-2">
          <UButton
            :to="{ name: 'cart' }"
            size="xl"
            color="primary"
            class="w-full justify-center"
            @click="close"
          >
            Ver a escolha
          </UButton>

          <UButton
            size="xl"
            variant="outline"
            class="w-full justify-center"
            @click="close"
          >
            Continuar
          </UButton>
        </div>
      </div>
    </template>
  </UDrawer>
</template>
