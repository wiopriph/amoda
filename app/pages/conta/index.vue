<script setup lang="ts">
import type { AccountOrderSummary } from '~/components/Account/OrderList.vue';


definePageMeta({ name: 'conta', layout: 'account', middleware: 'account' });

const title = 'Os meus pedidos | Amoda';

useHead({
  title,
  meta: [
    { name: 'description', content: 'Os pedidos feitos na Amoda e o estado de cada um.' },
    { name: 'robots', content: 'noindex, nofollow' },
  ],
});

const { isAdmin } = useAuth();
const { data: orders, error: ordersError } = await useFetch<AccountOrderSummary[]>('/api/account/orders');

const hasOrders = computed(() => Boolean(orders.value?.length));
</script>

<template>
  <div class="space-y-5">
    <section class="px-2 sm:px-0">
      <h1 class="heading-page">
        Os meus pedidos
      </h1>
    </section>

    <UAlert
      v-if="ordersError"
      color="error"
      variant="soft"
      icon="i-heroicons-exclamation-triangle"
      description="Não foi possível carregar os pedidos. Atualiza a página."
    />

    <AccountOrderList
      v-else-if="hasOrders"
      :orders="orders || []"
    />

    <UEmpty
      v-else
      variant="naked"
      icon="i-lucide-list"
      title="Ainda não tens pedidos."
      description="Quando fizeres um pedido no site, ele aparece aqui."
    >
      <template #actions>
        <UButton
          :to="{ name: 'products' }"
          color="primary"
        >
          Ver novidades
        </UButton>
      </template>
    </UEmpty>

    <UButton
      v-if="isAdmin"
      :to="{ name: 'admin' }"
      variant="ghost"
      color="neutral"
      icon="i-lucide-shield-check"
    >
      Painel de administração
    </UButton>
  </div>
</template>
