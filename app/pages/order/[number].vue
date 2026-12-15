<script setup lang="ts">
import { formatPrice } from '~/utils/formatPrice';
import { normalizeTotals } from '#shared/constants/coupons';


definePageMeta({ name: 'order-number' });

const route = useRoute();
const orderNumber = String(route.params.number);


const {
  data: order,
  error: orderError,
  pending: isOrderPending,
} = await useFetch<any>('/api/orders/get', { query: { number: orderNumber } });

const orderItems = computed(() => order.value?.items || []);
const orderTotals = computed(() => normalizeTotals(order.value?.totals));
const orderTotal = computed(() => orderTotals.value.total);

const pickupOffice = computed(() => order.value?.pickupOffice || null);
const pickupMapUrl = computed(() => {
  const office = pickupOffice.value;

  if (!office) {
    return null;
  }

  if (office.mapUrl) {
    return office.mapUrl;
  }

  if (office.locationLat && office.locationLng) {
    return `https://www.google.com/maps?q=${office.locationLat},${office.locationLng}`;
  }

  return null;
});

const guestContact = computed(() => order.value?.guestContact || null);

const nextSteps = [
  'Preparamos as tuas peças.',
  'Entramos em contacto no WhatsApp.',
  'Experimentas e decides com calma.',
];

const { user } = useAuth();
const showAccountLink = computed(() => Boolean(order.value?.isMine));
const showAccountInvite = computed(() => !user.value);

const { makeWhatsappHref } = useWhatsappLink();
const whatsappHref = makeWhatsappHref(() => `Olá! Quero confirmar a minha escolha #${orderNumber}.`);


const normalizePhoneNumber = (phone?: string | null) => phone?.replace(/[^\d+]/g, '') || '';


const title = `Reserva #${orderNumber} | Amoda`;
const description = `Detalhes da sua reserva #${orderNumber}: contacto, showroom e itens reservados. Sem pagamento online.`;

useHead({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'twitter:title', content: title },
    { property: 'twitter:description', content: description },
    { name: 'robots', content: 'noindex, nofollow' },
  ],
});
</script>

<template>
  <UPage>
    <UPageBody class="mx-auto max-w-6xl sm:px-6 lg:px-8">
      <UCard
        v-if="isOrderPending"
        class="py-10 text-center text-muted"
      >
        A carregar reserva...
      </UCard>

      <EmptyState
        v-else-if="orderError || !order"
        :actions="[{ label: 'Ver produtos', to: { name: 'products' } }]"
        icon="i-lucide-receipt"
        title="Reserva não encontrada"
      />

      <template v-else>
        <section class="mb-2 rounded-2xl bg-neutral-50 p-5 text-center sm:p-8">
          <div class="mx-auto flex size-14 items-center justify-center rounded-full bg-green-100 text-green-700">
            <UIcon
              name="i-lucide-check"
              class="size-7"
            />
          </div>

          <h1 class="mt-4 heading-page">
            Reserva criada com sucesso
          </h1>

          <div class="mt-5 rounded-lg bg-white px-4 py-3">
            <div class="text-sm text-muted">
              Número da reserva
            </div>

            <div class="text-2xl price">
              #{{ orderNumber }}
            </div>
          </div>

          <div class="mt-5 grid gap-3 sm:flex sm:justify-center">
            <UButton
              :to="whatsappHref"
              size="xl"
              color="success"
              target="_blank"
              icon="i-simple-icons-whatsapp"
              class="justify-center"
            >
              Falar connosco no WhatsApp
            </UButton>

            <UButton
              v-if="showAccountLink"
              :to="{ name: 'conta-pedidos-number', params: { number: orderNumber } }"
              size="xl"
              color="neutral"
              variant="soft"
              icon="i-lucide-user-round"
              class="justify-center"
            >
              Ver na minha conta
            </UButton>
          </div>
        </section>

        <div
          v-if="showAccountInvite"
          class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-neutral-100 px-2 py-4 sm:px-0"
        >
          <div class="min-w-0 flex-1 basis-56">
            <div class="heading-item">
              Acompanha este pedido na tua conta
            </div>

            <p class="mt-1 text-sm leading-6 text-muted">
              Cria a tua conta Amoda para ver o estado dos pedidos e guardar favoritos.
            </p>
          </div>

          <UButton
            :to="{ name: 'entrar', query: { redirected_from: '/conta' } }"
            variant="outline"
            class="shrink-0"
          >
            Criar conta
          </UButton>
        </div>

        <section class="mt-5 grid gap-5 sm:mt-6 lg:grid-cols-[1fr_340px] lg:items-start">
          <div class="space-y-5">
            <UCard>
              <h2 class="heading-block">
                Onde experimentar
              </h2>

              <template v-if="pickupOffice">
                <div class="mt-4 rounded-2xl bg-neutral-50 p-4">
                  <div class="font-bold text-highlighted">
                    {{ pickupOffice.name }}
                  </div>

                  <p
                    v-if="pickupOffice.address"
                    class="mt-2 text-sm leading-6"
                  >
                    {{ pickupOffice.address }}
                  </p>

                  <div class="mt-4 grid gap-2 sm:flex">
                    <UButton
                      v-if="pickupOffice.phone"
                      :to="`tel:${normalizePhoneNumber(pickupOffice?.phone)}`"
                      icon="i-lucide-phone"
                      color="neutral"
                      variant="soft"
                      size="md"
                      class="justify-center"
                    >
                      Ligar
                    </UButton>

                    <UButton
                      v-if="pickupMapUrl"
                      :to="pickupMapUrl"
                      target="_blank"
                      icon="i-lucide-map-pin"
                      variant="soft"
                      size="md"
                      class="justify-center"
                    >
                      Abrir no Google Maps
                    </UButton>
                  </div>
                </div>
              </template>

              <p
                v-else
                class="mt-3 text-sm italic text-muted"
              >
                O local ainda não foi definido - combinamos no WhatsApp.
              </p>
            </UCard>

            <UCard>
              <h2 class="heading-block">
                Itens reservados
              </h2>

              <div class="mt-4 divide-y divide-neutral-100">
                <div
                  v-for="orderItem in orderItems"
                  :key="orderItem.id"
                  class="flex gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <NuxtImg
                    :src="orderItem.image || '/placeholder.webp'"
                    :alt="orderItem.title"
                    class="h-20 w-16 shrink-0 rounded-2xl object-cover"
                  />

                  <div class="min-w-0 flex-1">
                    <NuxtLink
                      :to="{ name: 'product-slug', params: { slug: orderItem.slug } }"
                      class="line-clamp-2 text-sm font-bold text-highlighted hover:underline"
                    >
                      {{ orderItem.title }}
                    </NuxtLink>

                    <div class="mt-1 text-xs text-muted">
                      Tamanho: {{ orderItem.variant?.size || '—' }} ·
                      Cor: {{ orderItem.variant?.color || '—' }}
                    </div>

                    <div class="mt-2 flex items-center justify-between gap-3">
                      <div class="text-xs text-muted">
                        {{ orderItem.qty }} × {{ formatPrice(orderItem.unitPrice) }}
                      </div>

                      <div class="text-sm price">
                        {{ formatPrice(orderItem.totalPrice) }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="mt-4 border-t pt-4">
                <template v-if="orderTotals.discount > 0">
                  <div class="flex items-center justify-between gap-4 text-sm text-muted">
                    <span>Peças</span>

                    <span>{{ formatPrice(orderTotals.subtotal) }}</span>
                  </div>

                  <div class="mb-1 flex items-center justify-between gap-4 text-sm text-muted">
                    <span>Cupão {{ orderTotals.coupon?.code }}</span>

                    <span>−{{ formatPrice(orderTotals.discount) }}</span>
                  </div>
                </template>

                <div class="flex items-center justify-between gap-4">
                  <span class="text-sm font-semibold text-highlighted">
                    Total se levar tudo
                  </span>

                  <span class="text-lg price">
                    {{ formatPrice(orderTotal) }}
                  </span>
                </div>

                <p class="mt-2 text-xs leading-5 text-muted">
                  Ainda não pagaste nada. O valor é só uma referência. Pagas depois de experimentar e só pelo que decidires levar.
                </p>
              </div>
            </UCard>
          </div>

          <aside class="space-y-5">
            <UCard>
              <h2 class="heading-item">
                O que acontece agora?
              </h2>

              <div class="mt-4 space-y-3">
                <div
                  v-for="(nextStep, nextStepIndex) in nextSteps"
                  :key="nextStep"
                  class="flex gap-3"
                >
                  <div class="flex size-7 shrink-0 items-center justify-center rounded-full bg-inverted text-xs font-medium text-inverted">
                    {{ nextStepIndex + 1 }}
                  </div>

                  <p class="text-sm leading-6 text-muted">
                    {{ nextStep }}
                  </p>
                </div>
              </div>
            </UCard>

            <UCard>
              <h2 class="heading-item">
                Os seus dados
              </h2>

              <div class="mt-3 text-sm leading-6">
                <div
                  v-if="guestContact?.name"
                  class="font-semibold text-highlighted"
                  v-text="guestContact.name"
                />

                <a
                  v-if="guestContact?.phone"
                  :href="`tel:${normalizePhoneNumber(guestContact?.phone)}`"
                  class="text-primary underline underline-offset-4"
                >
                  {{ guestContact.phone }}
                </a>
              </div>
            </UCard>
          </aside>
        </section>
      </template>
    </UPageBody>
  </UPage>
</template>
