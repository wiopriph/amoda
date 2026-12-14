<script setup lang="ts">
import { formatPrice } from '~/utils/formatPrice';
import { formatDate } from '~/utils/formatDate';
import { couponLabel, type CouponSummary } from '#shared/constants/coupons';


definePageMeta({ name: 'conta-cupoes', layout: 'account', middleware: 'account' });

useHead({
  title: 'Os meus cupões | Amoda',
  meta: [
    { name: 'description', content: 'Os cupões de desconto disponíveis na tua conta Amoda.' },
    { name: 'robots', content: 'noindex, nofollow' },
  ],
});

type AccountCoupon = CouponSummary & {
  minSubtotal: number | null
  maxDiscount: number | null
  expiresAt: string | null
  status: 'available' | 'used' | 'expired' | 'inactive'
  usedInOrder: string | null
};

const { data: coupons, error } = await useFetch<AccountCoupon[]>('/api/account/coupons');

const STATUS_LABELS: Record<AccountCoupon['status'], string> = {
  available: 'Disponível',
  used: 'Usado',
  expired: 'Expirado',
  inactive: 'Indisponível',
};

const STATUS_COLORS: Record<AccountCoupon['status'], 'success' | 'neutral' | 'error'> = {
  available: 'success',
  used: 'neutral',
  expired: 'error',
  inactive: 'neutral',
};

const validityText = (coupon: AccountCoupon) => {
  if (coupon.status === 'used') {
    return coupon.usedInOrder ? `Usado no pedido #${coupon.usedInOrder}` : '';
  }

  if (!coupon.expiresAt) {
    return coupon.status === 'available' ? 'Sem data de validade' : '';
  }

  return coupon.status === 'expired' ? `Expirou em ${formatDate(coupon.expiresAt)}` : `Válido até ${formatDate(coupon.expiresAt)}`;
};

const conditions = (coupon: AccountCoupon) => {
  const parts: string[] = [];

  if (coupon.minSubtotal) {
    parts.push(`em compras a partir de ${formatPrice(coupon.minSubtotal)}`);
  }

  if (coupon.maxDiscount) {
    parts.push(`até ${formatPrice(coupon.maxDiscount)}`);
  }

  return parts.join(' · ');
};
</script>

<template>
  <div class="space-y-5">
    <section class="px-2 sm:px-0">
      <h1 class="heading-page">
        Os meus cupões
      </h1>

      <p class="mt-2 text-sm leading-6 text-muted sm:text-base">
        Os cupões disponíveis aplicam-se sozinhos quando fazes um pedido no site.
      </p>
    </section>

    <UAlert
      v-if="error"
      color="error"
      variant="soft"
      icon="i-heroicons-exclamation-triangle"
      description="Não foi possível carregar os cupões. Atualiza a página."
    />

    <ul
      v-else-if="coupons?.length"
      class="divide-y divide-neutral-100 border-y border-neutral-100"
    >
      <li
        v-for="coupon in coupons"
        :key="coupon.code"
        :class="coupon.status === 'available' ? '' : 'opacity-60'"
        class="flex items-center gap-4 px-2 py-4 sm:px-0"
      >
        <div
          class="w-16 shrink-0 text-2xl price"
          v-text="couponLabel(coupon)"
        />

        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span
              class="text-sm font-medium tracking-wide text-highlighted"
              v-text="coupon.code"
            />

            <UBadge
              :color="STATUS_COLORS[coupon.status]"
              variant="subtle"
              size="sm"
            >
              {{ STATUS_LABELS[coupon.status] }}
            </UBadge>
          </div>

          <div class="mt-1 text-xs text-muted">
            {{ [validityText(coupon), conditions(coupon)].filter(Boolean).join(' · ') }}
          </div>
        </div>
      </li>
    </ul>

    <UEmpty
      v-else
      variant="naked"
      icon="i-lucide-ticket"
      title="Ainda não tens cupões."
      description="Quando tiveres um desconto disponível, ele aparece aqui."
    />
  </div>
</template>
