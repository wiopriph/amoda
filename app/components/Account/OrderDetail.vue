<script setup lang="ts">
import { formatPrice } from '~/utils/formatPrice';
import { formatDate } from '~/utils/formatDate';
import { colorLabel } from '#shared/constants/colors';
import { orderStatusColor, orderStatusDescription, orderStatusLabel } from '#shared/constants/orderStatus';
import { normalizeTotals } from '#shared/constants/coupons';


const props = defineProps<{
  order: any
}>();

const pickupOffice = computed(() => props.order?.pickupOffice || null);
const totals = computed(() => normalizeTotals(props.order?.totals));

const pickupMapUrl = computed(() => {
  const office = pickupOffice.value;

  if (!office) {
    return null;
  }

  if (office.mapUrl) {
    return office.mapUrl;
  }

  return office.locationLat && office.locationLng ?
    `https://www.google.com/maps?q=${office.locationLat},${office.locationLng}` :
    null;
});

const { makeWhatsappHref } = useWhatsappLink();
const whatsappHref = makeWhatsappHref(() => `Olá! Tenho uma dúvida sobre o meu pedido #${props.order?.number}.`);

const variantLabel = (item: any) => [item.variant?.size, colorLabel(item.variant?.color)].filter(Boolean).join(' · ');
</script>

<template>
  <div class="px-2 sm:px-0">
    <UButton
      :to="{ name: 'conta' }"
      variant="link"
      color="neutral"
      icon="i-lucide-arrow-left"
      class="mb-2 px-0"
      size="sm"
    >
      Os meus pedidos
    </UButton>

    <h1 class="heading-page">
      Pedido #{{ order.number }}
    </h1>

    <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
      <UBadge
        :color="orderStatusColor(order.status)"
        variant="subtle"
      >
        {{ orderStatusLabel(order.status) }}
      </UBadge>

      <span
        class="text-sm text-muted"
        v-text="formatDate(order.createdAt)"
      />
    </div>

    <p class="mt-3 max-w-2xl text-sm leading-6 text-toned sm:text-base">
      {{ orderStatusDescription(order.status) }}
    </p>

    <div class="mt-6 grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start lg:gap-12">
      <section>
        <h2 class="heading-block">
          Peças
        </h2>

        <ul class="mt-3 divide-y divide-neutral-100 border-y border-neutral-100">
          <li
            v-for="item in order.items"
            :key="item.id"
            class="flex gap-3 py-4"
          >
            <NuxtLink
              :to="{ name: 'product-slug', params: { slug: item.slug } }"
              class="shrink-0"
            >
              <NuxtImg
                :src="item.image || '/placeholder.webp'"
                :alt="item.title"
                class="h-20 w-15 rounded-lg bg-neutral-100 object-cover object-top"
              />
            </NuxtLink>

            <div class="flex min-w-0 flex-1 flex-col">
              <NuxtLink
                :to="{ name: 'product-slug', params: { slug: item.slug } }"
                class="line-clamp-2 text-sm text-highlighted"
              >
                {{ item.title }}
              </NuxtLink>

              <div
                v-if="variantLabel(item)"
                class="mt-1 text-xs text-muted"
                v-text="variantLabel(item)"
              />

              <div class="mt-auto flex items-end justify-between gap-3 pt-2">
                <div class="text-xs text-muted">
                  {{ item.qty }} × {{ formatPrice(item.unitPrice) }}
                </div>

                <div class="text-sm price">
                  {{ formatPrice(item.totalPrice) }}
                </div>
              </div>
            </div>
          </li>
        </ul>
      </section>

      <aside class="space-y-5">
        <div class="rounded-lg bg-neutral-50 p-5">
          <h2 class="heading-block">
            Resumo
          </h2>

          <div class="mt-4 space-y-3 text-sm">
            <template v-if="totals.discount > 0">
              <div class="flex items-center justify-between gap-4">
                <span class="text-muted">Peças</span>

                <span class="text-highlighted">{{ formatPrice(totals.subtotal) }}</span>
              </div>

              <div class="flex items-center justify-between gap-4">
                <span class="text-muted">Cupão {{ totals.coupon?.code }}</span>

                <span class="text-highlighted">−{{ formatPrice(totals.discount) }}</span>
              </div>
            </template>

            <div
              :class="totals.discount > 0 ? 'border-t border-neutral-200 pt-3' : ''"
              class="flex items-baseline justify-between gap-4"
            >
              <span class="font-medium text-highlighted">
                Total se levares tudo
              </span>

              <span class="text-lg price">
                {{ formatPrice(totals.total) }}
              </span>
            </div>
          </div>

          <p class="mt-3 text-xs leading-5 text-muted">
            Pagas só depois de experimentar e apenas o que decidires levar.
          </p>
        </div>

        <div v-if="pickupOffice">
          <h2 class="heading-block">
            Ponto para experimentar
          </h2>

          <div class="mt-3 text-sm font-medium text-highlighted">
            {{ pickupOffice.name }}
          </div>

          <p
            v-if="pickupOffice.address"
            class="mt-1 text-sm leading-6 text-muted"
          >
            {{ pickupOffice.address }}
          </p>

          <UButton
            v-if="pickupMapUrl"
            :to="pickupMapUrl"
            target="_blank"
            icon="i-lucide-map-pin"
            variant="outline"
            class="mt-3"
          >
            Abrir no Google Maps
          </UButton>
        </div>

        <WhatsappRow
          :href="whatsappHref"
          label="Falar sobre este pedido"
          class="border-y border-neutral-100"
        />
      </aside>
    </div>
  </div>
</template>
