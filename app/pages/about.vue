<script setup lang="ts">
import {
  COMPANY_ADDRESS,
  COMPANY_ADDRESS_MAP_LINK,
  FACEBOOK_LINK,
  INSTAGRAM_LINK,
  TIKTOK_FOLLOWERS_LABEL,
  TIKTOK_LINK,
} from '~/constants/contacts';
import type { InfoEntry } from '~/components/Info/Entries.vue';


definePageMeta({ name: 'about' });

const title = 'Sobre a Amoda | Loja online de roupa feminina em Angola';
const description = 'Conhece a Amoda: loja online de roupa feminina em Angola, com showroom em Luanda. Escolhes no site, experimentas e pagas só o que gostares.';
const pageUrl = 'https://amoda.ao/about';

useHead(() => ({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:url', content: pageUrl },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    ...buildPageOgImageMeta('about', 'Sobre a Amoda'),
  ],
  link: [
    { rel: 'canonical', href: pageUrl },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: title,
        description,
        inLanguage: 'pt-AO',
        isPartOf: { '@id': 'https://amoda.ao/#website' },
        about: { '@id': 'https://amoda.ao/#organization' },
      }),
    },
  ],
}));

type AboutCategory = {
  slug: string
  name: string
  parent_id?: number | null
};

const { data: categoriesResponse } = await useFetch<AboutCategory[]>('/api/categories/list');

// Корень дерева - это весь каталог, он уже есть кнопкой в шапке страницы
const categoryLinks = computed(() => (categoriesResponse.value || []).filter(category => category.parent_id));

const serviceEntries: InfoEntry[] = [
  {
    title: 'Entrega em Luanda',
    text: 'Ao domicílio. O custo depende da morada e é combinado contigo no WhatsApp antes de a encomenda sair.',
  },
  {
    title: 'Showroom',
    text: 'Levantas e experimentas no showroom, sem custo de entrega.',
  },
  {
    title: 'Províncias',
    text: 'Enviamos para fora de Luanda. Os detalhes do envio são combinados no WhatsApp.',
  },
  {
    title: 'Pagamento',
    text: 'Em dinheiro, por transferência ou TPA, depois de experimentares.',
  },
  {
    title: 'Roupa interior',
    text: 'Por higiene, não se experimenta nem se devolve.',
  },
];

const socialLinks = [
  { icon: 'i-simple-icons-tiktok', label: `TikTok · ${TIKTOK_FOLLOWERS_LABEL} seguidoras`, href: TIKTOK_LINK },
  { icon: 'i-simple-icons-instagram', label: 'Instagram', href: INSTAGRAM_LINK },
  { icon: 'i-simple-icons-facebook', label: 'Facebook', href: FACEBOOK_LINK },
];

const { makeWhatsappHref } = useWhatsappLink();
const whatsappHref = makeWhatsappHref(() => 'Olá! Quero saber mais sobre a Amoda.');
</script>

<template>
  <InfoPage
    :whatsappHref="whatsappHref"
    :facts="['Showroom em Luanda', 'Sem pagamento antecipado', 'Envio para as províncias']"
    title="Sobre a Amoda"
    lead="A Amoda é uma loja online de roupa feminina em Angola, com showroom em Luanda. Escolhes as peças no site, experimentas e pagas só o que gostares."
    whatsappLabel="Falar com a Amoda no WhatsApp"
  >
    <template #actions>
      <UButton
        :to="{ name: 'products' }"
        size="xl"
        color="primary"
        class="justify-center"
      >
        Ver a coleção
      </UButton>

      <UButton
        :to="{ name: 'delivery' }"
        size="xl"
        variant="outline"
        class="justify-center"
      >
        Como comprar
      </UButton>
    </template>

    <InfoSection title="Primeiro provas, depois pagas">
      <p class="text-sm leading-7 text-toned sm:text-base">
        Comprar roupa online sem ver a peça é arriscado: o tamanho pode não servir e o tecido pode ser diferente da foto. Na Amoda o pagamento vem depois da prova. Recebes o pedido em casa ou no showroom, vês como a peça te fica e só então decides. O que não servir, não levas.
      </p>
    </InfoSection>

    <InfoSection
      v-if="categoryLinks.length"
      title="O que vendemos"
      lead="Moda feminina para o dia a dia e para ocasiões especiais. Cada peça tem fotos, preço em kwanzas e os tamanhos disponíveis."
    >
      <ul class="flex flex-wrap gap-x-5 gap-y-2 text-sm sm:text-base">
        <li
          v-for="category in categoryLinks"
          :key="category.slug"
        >
          <NuxtLink
            :to="{ name: 'category-slug', params: { slug: category.slug } }"
            class="text-toned underline underline-offset-4 transition hover:text-highlighted"
          >
            {{ category.name }}
          </NuxtLink>
        </li>
      </ul>
    </InfoSection>

    <InfoSection title="Entrega e pagamento">
      <InfoEntries :entries="serviceEntries" />

      <NuxtLink
        :to="{ name: 'return-policy' }"
        class="mt-4 inline-block text-sm text-toned underline underline-offset-4 transition hover:text-highlighted"
      >
        Regras de trocas e devoluções
      </NuxtLink>
    </InfoSection>

    <InfoSection title="Showroom em Luanda">
      <p
        class="text-sm leading-7 text-toned sm:text-base"
        v-text="COMPANY_ADDRESS"
      />

      <div class="mt-4 grid gap-3 sm:flex sm:flex-wrap">
        <UButton
          :to="COMPANY_ADDRESS_MAP_LINK"
          target="_blank"
          variant="outline"
          icon="i-lucide-map-pin"
          class="justify-center"
        >
          Abrir no Google Maps
        </UButton>

        <UButton
          :to="{ name: 'pickup-points' }"
          variant="outline"
          class="justify-center"
        >
          Ver o horário
        </UButton>
      </div>
    </InfoSection>

    <InfoSection title="Onde nos encontrar">
      <div class="grid gap-3 sm:flex sm:flex-wrap">
        <UButton
          v-for="socialLink in socialLinks"
          :key="socialLink.href"
          :to="socialLink.href"
          :icon="socialLink.icon"
          target="_blank"
          variant="outline"
          class="justify-center"
        >
          {{ socialLink.label }}
        </UButton>

        <UButton
          :to="{ name: 'contacts' }"
          variant="outline"
          class="justify-center"
        >
          Todos os contactos
        </UButton>
      </div>
    </InfoSection>
  </InfoPage>
</template>
