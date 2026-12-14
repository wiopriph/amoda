<script setup lang="ts">
import { useAnalyticsEvent } from '~/composables/useAnalyticsEvent';
import { formatPrice } from '~/utils/formatPrice';
import { makeGa4Item } from '~/utils/ga4';
import { smallImageUrl } from '~/utils/productImages';
import { colorLabel } from '#shared/constants/colors';


definePageMeta({ name: 'cart' });

const title = 'A tua escolha para experimentar';
const description = 'Revê a tua escolha na Amoda antes de confirmar. Não pagas online: experimentas primeiro e pagas só o que gostares.';

useHead(() => ({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'twitter:title', content: title },
    { property: 'twitter:description', content: description },
    { name: 'robots', content: 'noindex, nofollow' },
  ],
}));

const {
  items: cartItems,
  totalKz,
  increment,
  decrement,
  remove,
  add: addToCart,
  isPending: isCartPending,
  error: cartError,
} = useCart();

const { trackBeginCheckout } = useAnalyticsEvent();

const totalCount = computed(() => cartItems.value.reduce((total, cartItem) => total + cartItem.qty, 0));

const getProductTo = (cartItem: any) => ({
  name: 'product-slug',
  params: { slug: cartItem.slug },
});

const stockLimitText = (cartItem: any) => (cartItem.stock === 1 ? 'Última unidade disponível' : `Só restam ${cartItem.stock} unidades`);

const isAtStockLimit = (cartItem: any) => cartItem.stock !== null && cartItem.qty >= cartItem.stock;

const getAnalyticsItems = () => cartItems.value.map(cartItem =>
  makeGa4Item({
    productId: cartItem.productId,
    name: cartItem.productName,
    brand: cartItem.brand ?? undefined,
    price: cartItem.price,
    quantity: cartItem.qty,
    variantId: cartItem.variantId,
    sizeId: cartItem.sizeId,
    variantLabel: cartItem.variantLabel ?? undefined,
    sizeLabel: cartItem.sizeLabel ?? undefined,
    categoryName: cartItem.categoryName ?? undefined,
  }),
);

const trackCheckoutIntent = () => {
  if (!cartItems.value.length) {
    return;
  }

  if (import.meta.client) {
    trackBeginCheckout({
      value: totalKz.value,
      items: getAnalyticsItems(),
    });
  }
};

const openCheckout = () => {
  trackCheckoutIntent();

  navigateTo({ name: 'checkout' });
};

const buildCartMessage = () => {
  if (!cartItems.value.length) {
    return 'Olá! Quero confirmar a minha escolha na Amoda.';
  }

  const lines = cartItems.value.map((cartItem, index) => {
    const variant = [colorLabel(cartItem.variantLabel), cartItem.sizeLabel].filter(Boolean).join(' / ');
    const suffix = variant ? ` (${variant})` : '';

    return `${index + 1}. ${cartItem.productName}${suffix} ×${cartItem.qty} — ${formatPrice(cartItem.price * cartItem.qty)}`;
  });

  return [
    'Olá! Quero confirmar a minha escolha na Amoda:',
    '',
    ...lines,
    '',
    `Total: ${formatPrice(totalKz.value)}`,
  ].join('\n');
};

const { makeWhatsappHref } = useWhatsappLink();
const whatsappHref = makeWhatsappHref(buildCartMessage);

const variantLine = (cartItem: any) => [colorLabel(cartItem.variantLabel), cartItem.sizeLabel ? `Tamanho ${cartItem.sizeLabel}` : null]
  .filter(Boolean)
  .join(' · ');

const toast = useToast();

// Удаление с отменой: снимок строки хранит всё, что нужно, чтобы вернуть вещь тем же addItem
const removeWithUndo = async (cartItem: any) => {
  const snapshot = { ...cartItem };

  await remove(cartItem.key);

  toast.add({
    title: 'Artigo removido',
    description: snapshot.productName,
    color: 'neutral',
    actions: [{
      label: 'Anular',
      variant: 'outline',
      onClick: () => {
        addToCart(
          { id: snapshot.productId, slug: snapshot.slug, title: snapshot.productName, images: snapshot.image ? [{ url: snapshot.image }] : [] },
          { id: snapshot.variantId, color: snapshot.variantLabel, price: snapshot.price },
          { id: snapshot.sizeId, size: snapshot.sizeLabel, stock: snapshot.stock },
          snapshot.qty,
        );
      },
    }],
  });
};

const { total: totalWithCoupon, watchCart: watchCartCoupon } = useCheckoutCoupon();

watchCartCoupon();
</script>

<template>
  <UPage>
    <UPageBody
      :ui="{ base: 'space-y-0' }"
      class="mx-auto max-w-6xl px-2 sm:px-6 lg:px-8"
    >
      <h1 class="heading-page">
        A tua escolha
      </h1>

      <UEmpty
        v-if="!cartItems.length"
        class="mt-6"
        icon="i-heroicons-shopping-bag"
        title="A tua escolha está vazia"
        description="Escolhe algumas peças para experimentar. Não precisas de pagar agora."
      >
        <template #actions>
          <UButton
            :to="{ name: 'products' }"
            color="primary"
            size="lg"
          >
            Ver produtos
          </UButton>
        </template>
      </UEmpty>

      <template v-else>
        <div class="mt-4 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start lg:gap-12">
          <ul class="divide-y divide-neutral-100 border-y border-neutral-100">
            <li
              v-for="cartItem in cartItems"
              :key="cartItem.key"
              class="flex gap-3 py-4 sm:gap-4"
            >
              <NuxtLink
                :to="getProductTo(cartItem)"
                class="shrink-0"
              >
                <NuxtImg
                  :src="smallImageUrl(cartItem.image) || '/placeholder.webp'"
                  :alt="cartItem.productName"
                  width="96"
                  height="128"
                  class="h-28 w-21 rounded-lg bg-neutral-100 object-cover object-top sm:h-32 sm:w-24"
                />
              </NuxtLink>

              <div class="flex min-w-0 flex-1 flex-col">
                <div class="flex items-start justify-between gap-3">
                  <NuxtLink
                    :to="getProductTo(cartItem)"
                    class="line-clamp-2 text-sm text-highlighted sm:text-base"
                  >
                    {{ cartItem.productName }}
                  </NuxtLink>

                  <button
                    type="button"
                    :aria-label="`Remover ${cartItem.productName}`"
                    class="-mr-2 -mt-2 flex size-9 shrink-0 items-center justify-center rounded-full text-dimmed transition hover:text-highlighted"
                    @click="removeWithUndo(cartItem)"
                  >
                    <UIcon
                      name="i-lucide-x"
                      class="size-4"
                    />
                  </button>
                </div>

                <div class="mt-1 flex items-center gap-1.5 text-xs text-muted sm:text-sm">
                  <ColorSwatch
                    v-if="cartItem.variantLabel"
                    :color="cartItem.variantLabel"
                    :size="12"
                  />

                  <span v-text="variantLine(cartItem) || '—'" />
                </div>

                <div class="mt-auto flex items-end justify-between gap-3 pt-3">
                  <QuantityStepper
                    :quantity="cartItem.qty"
                    :canIncrement="!isAtStockLimit(cartItem)"
                    :canDecrement="cartItem.qty > 1"
                    @increment="increment(cartItem.key)"
                    @decrement="decrement(cartItem.key)"
                  />

                  <div
                    class="text-base price"
                    v-text="formatPrice(cartItem.price * cartItem.qty)"
                  />
                </div>

                <p
                  v-if="isAtStockLimit(cartItem)"
                  class="mt-1.5 text-xs text-muted"
                  aria-live="polite"
                  v-text="stockLimitText(cartItem)"
                />
              </div>
            </li>
          </ul>

          <aside class="space-y-5 lg:sticky lg:top-(--app-header-offset) lg:pt-4">
            <div>
              <h2 class="heading-block">
                Resumo do pedido
              </h2>

              <div class="mt-4 space-y-3">
                <div class="flex justify-between text-sm">
                  <span
                    class="text-muted"
                    v-text="`Artigos (${totalCount})`"
                  />

                  <span
                    class="text-highlighted"
                    v-text="formatPrice(totalKz)"
                  />
                </div>

                <CheckoutCouponLine
                  redirectTo="/cart"
                  :total="totalKz"
                />

                <div class="flex items-baseline justify-between gap-4 border-t border-neutral-100 pt-3">
                  <span class="text-sm font-medium text-highlighted">
                    Total se levares tudo
                  </span>

                  <span
                    class="text-lg price"
                    v-text="formatPrice(totalWithCoupon)"
                  />
                </div>

                <UAlert
                  v-if="cartError"
                  color="warning"
                  variant="soft"
                  icon="i-lucide-cloud-off"
                  description="Não foi possível atualizar a escolha. Tenta novamente."
                />

                <div
                  v-else-if="isCartPending"
                  class="flex items-center gap-2 text-xs text-muted"
                >
                  <UIcon
                    name="i-lucide-loader-2"
                    class="size-4 animate-spin"
                  />

                  <span>A guardar escolha...</span>
                </div>
              </div>

              <UButton
                size="xl"
                color="primary"
                class="mt-5 hidden w-full justify-center lg:flex"
                @click="openCheckout"
              >
                Continuar para o pedido
              </UButton>

              <p class="mt-2 hidden text-center text-xs text-muted lg:block">
                Sem pagamento agora. No próximo passo escolhes entrega ou recolha.
              </p>
            </div>

            <ProductPromise />

            <a
              :href="whatsappHref"
              target="_blank"
              rel="noopener noreferrer"
              class="group flex items-center gap-3 border-y border-neutral-100 py-3"
              @click="trackCheckoutIntent"
            >
              <UIcon
                name="i-simple-icons-whatsapp"
                class="size-5 shrink-0 text-success"
              />

              <span class="min-w-0 flex-1 text-sm text-highlighted">
                Prefiro enviar pelo WhatsApp
              </span>

              <UIcon
                name="i-lucide-chevron-right"
                class="size-4 shrink-0 text-dimmed transition group-hover:translate-x-0.5 group-hover:text-highlighted"
              />
            </a>
          </aside>
        </div>

        <div class="page-action-bar fixed bottom-(--app-tabbar-height) left-0 right-0 z-40 border-t border-neutral-200 bg-white px-3 py-2.5 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] lg:hidden">
          <div class="flex items-center gap-3">
            <div class="min-w-0">
              <div class="text-xs text-muted">
                Total · sem pagamento agora
              </div>

              <div
                class="text-lg price"
                v-text="formatPrice(totalWithCoupon)"
              />
            </div>

            <UButton
              size="xl"
              color="primary"
              class="ml-auto shrink-0 justify-center"
              @click="openCheckout"
            >
              Continuar
            </UButton>
          </div>
        </div>
      </template>
    </UPageBody>
  </UPage>
</template>
