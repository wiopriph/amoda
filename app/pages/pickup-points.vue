<script setup lang="ts">
import { getCompactSchedule, getOpeningStatus, type OpeningHours, type ScheduleGroup } from '#shared/utils/openingHours';


definePageMeta({ name: 'pickup-points' });

const title = 'Showroom da Amoda em Luanda | Horário e mapa';
const description = 'Visite o showroom da Amoda em Luanda: veja endereço, horário, contacto e localização para provar antes de pagar.';

useHead({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    ...buildPageOgImageMeta('pickup-points', 'Amoda - showroom em Luanda'),
  ],
  link: [
    { rel: 'canonical', href: 'https://amoda.ao/pickup-points' },
  ],
});

type Office = {
  id: number
  name: string
  description?: string | null
  address?: string | null
  phone?: string | null
  opening_hours?: OpeningHours | null
  location_lat?: number | null
  location_lng?: number | null
  map_url?: string | null
};

type PickupPoint = Office & {
  isOpen: boolean
  mapUrl: string | null
  phoneHref: string | null
  schedule: ScheduleGroup[]
};

const closedLabel = 'Fechado';
const openNowLabel = 'Aberto agora';

const { data: officesResponse, error } = await useFetch<{ items: Office[] }>('/api/offices/list');

const toTel = (phone?: string | null) => {
  if (!phone) {
    return '';
  }

  return phone.replace(/[^\d+]/g, '');
};

const resolveMapUrl = (office: Office) => {
  if (office.map_url) {
    return office.map_url;
  }

  if (office.location_lat && office.location_lng) {
    return `https://www.google.com/maps?q=${office.location_lat},${office.location_lng}`;
  }

  return null;
};

const toPickupPoint = (office: Office): PickupPoint => {
  const phoneNumber = toTel(office.phone);

  return {
    ...office,
    isOpen: getOpeningStatus(office.opening_hours).isOpen,
    mapUrl: resolveMapUrl(office),
    phoneHref: phoneNumber ? `tel:${phoneNumber}` : null,
    schedule: getCompactSchedule(office.opening_hours),
  };
};

const pickupPoints = computed(() => (officesResponse.value?.items ?? []).map(toPickupPoint));

const { makeWhatsappHref } = useWhatsappLink();
const whatsappHref = makeWhatsappHref(() => 'Olá! Quero ajuda com o showroom da Amoda.');
</script>

<template>
  <InfoPage
    :whatsappHref="whatsappHref"
    title="Showroom"
    lead="Vê o endereço e o horário, e abre a localização no mapa."
    whatsappLabel="Tirar dúvidas antes da visita"
  >
    <UAlert
      v-if="error"
      variant="soft"
      color="error"
      icon="i-lucide-alert-triangle"
      title="Erro ao carregar o showroom."
    />

    <EmptyState
      v-else-if="pickupPoints.length === 0"
      icon="i-lucide-map-pin"
      title="Ainda não há showroom disponível."
    />

    <section
      v-for="point in pickupPoints"
      v-else
      :key="point.id"
    >
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2
          class="heading-section"
          v-text="point.name"
        />

        <UBadge
          :color="point.isOpen ? 'success' : 'neutral'"
          variant="subtle"
        >
          {{ point.isOpen ? openNowLabel : closedLabel }}
        </UBadge>
      </div>

      <p
        v-if="point.address"
        class="mt-2 text-sm leading-6 text-toned sm:text-base"
        v-text="point.address"
      />

      <p
        v-if="point.description"
        class="mt-2 whitespace-pre-line text-sm leading-6 text-muted"
        v-text="point.description"
      />

      <h3 class="mt-6 heading-block">
        Horário
      </h3>

      <dl class="mt-3 divide-y divide-neutral-100 border-y border-neutral-100 text-sm">
        <div
          v-for="group in point.schedule"
          :key="`${group.label}-${group.value}`"
          class="flex items-center justify-between gap-3 py-2.5"
        >
          <dt
            class="text-toned"
            v-text="group.label"
          />

          <dd
            class="tabular-nums text-highlighted"
            v-text="group.value"
          />
        </div>
      </dl>

      <div class="mt-5 grid gap-3 sm:flex sm:flex-wrap">
        <UButton
          v-if="point.mapUrl"
          :to="point.mapUrl"
          target="_blank"
          color="primary"
          size="lg"
          icon="i-lucide-map-pin"
          class="justify-center"
        >
          Abrir no Google Maps
        </UButton>

        <UButton
          v-if="point.phoneHref"
          :to="point.phoneHref"
          variant="outline"
          size="lg"
          icon="i-lucide-phone"
          class="justify-center"
        >
          Ligar
        </UButton>
      </div>
    </section>
  </InfoPage>
</template>
