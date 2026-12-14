<script setup lang="ts">
import { formatPrice } from '~/utils/formatPrice';
import { formatDate } from '~/utils/formatDate';
import { orderStatusColor, orderStatusLabel } from '#shared/constants/orderStatus';


export type AccountOrderSummary = {
  number: string
  status: string
  paymentStatus: string
  total: number
  createdAt: string
  itemsCount: number
  images: string[]
};

defineProps<{
  orders: AccountOrderSummary[]
}>();

const itemsLabel = (count: number) => (count === 1 ? '1 peça' : `${count} peças`);
</script>

<template>
  <ul class="divide-y divide-neutral-100 border-y border-neutral-100">
    <li
      v-for="order in orders"
      :key="order.number"
    >
      <NuxtLink
        :to="{ name: 'conta-pedidos-number', params: { number: order.number } }"
        class="group flex items-center gap-3 px-2 py-4 sm:px-0"
      >
        <div class="flex shrink-0 -space-x-3">
          <NuxtImg
            v-for="(image, imageIndex) in order.images.length ? order.images : ['/placeholder.webp']"
            :key="`${order.number}-${imageIndex}`"
            :src="image"
            alt=""
            class="h-16 w-12 rounded-lg border-2 border-white bg-neutral-100 object-cover object-top"
          />
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span class="text-sm font-medium text-highlighted">
              #{{ order.number }}
            </span>

            <UBadge
              :color="orderStatusColor(order.status)"
              variant="subtle"
              size="sm"
            >
              {{ orderStatusLabel(order.status) }}
            </UBadge>
          </div>

          <div class="mt-1 text-xs text-muted">
            {{ formatDate(order.createdAt) }} · {{ itemsLabel(order.itemsCount) }}
          </div>

          <div class="mt-1 text-sm price">
            {{ formatPrice(order.total) }}
          </div>
        </div>

        <UIcon
          name="i-lucide-chevron-right"
          class="size-4 shrink-0 text-dimmed transition group-hover:translate-x-0.5 group-hover:text-highlighted"
        />
      </NuxtLink>
    </li>
  </ul>
</template>
