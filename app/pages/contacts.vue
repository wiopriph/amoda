<script setup lang="ts">
import {
  COMPANY_ADDRESS,
  COMPANY_ADDRESS_MAP_LINK,
  CONTACT_EMAIL,
  FACEBOOK_LINK,
  TIKTOK_LINK,
} from '~/constants/contacts';


definePageMeta({ name: 'contacts' });

const title = 'Contactos da Amoda | WhatsApp, escolhas e pontos em Luanda';
const description = 'Fala com a Amoda pelo WhatsApp para escolhas, tamanhos e o showroom em Luanda. Vê também TikTok, Facebook, email e endereço.';

useHead(() => ({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    ...buildPageOgImageMeta('contacts', 'Amoda - contactos'),
  ],
  link: [
    { rel: 'canonical', href: 'https://amoda.ao/contacts' },
  ],
}));

const { makeWhatsappHref } = useWhatsappLink();
const waLink = makeWhatsappHref(() => 'Olá! Preciso de ajuda com uma escolha na Amoda.');

const channels = [
  { icon: 'i-simple-icons-tiktok', label: 'TikTok', note: 'Looks, novidades e inspirações', href: TIKTOK_LINK },
  { icon: 'i-simple-icons-facebook', label: 'Facebook', note: 'Novidades, coleções e mensagens diretas', href: FACEBOOK_LINK },
  { icon: 'i-lucide-mail', label: 'Email', note: 'Questões gerais e informação oficial', href: `mailto:${CONTACT_EMAIL}` },
];
</script>

<template>
  <InfoPage
    title="Como podemos ajudar?"
    lead="Fala connosco para confirmar escolhas, tirar dúvidas ou combinar a visita ao showroom."
  >
    <template #actions>
      <UButton
        :to="waLink"
        target="_blank"
        color="success"
        size="xl"
        icon="i-simple-icons-whatsapp"
        class="justify-center"
      >
        Abrir WhatsApp
      </UButton>
    </template>

    <InfoSection title="Outros canais">
      <ul class="divide-y divide-neutral-100 border-y border-neutral-100">
        <li
          v-for="channel in channels"
          :key="channel.label"
        >
          <a
            :href="channel.href"
            target="_blank"
            rel="noopener noreferrer"
            class="group flex items-center gap-3 py-3.5"
          >
            <UIcon
              :name="channel.icon"
              class="size-5 shrink-0 text-highlighted"
            />

            <span class="min-w-0 flex-1">
              <span
                class="block text-sm font-medium text-highlighted"
                v-text="channel.label"
              />

              <span
                class="block text-xs text-muted"
                v-text="channel.note"
              />
            </span>

            <UIcon
              name="i-lucide-chevron-right"
              class="size-4 shrink-0 text-dimmed transition group-hover:translate-x-0.5 group-hover:text-highlighted"
            />
          </a>
        </li>
      </ul>
    </InfoSection>

    <InfoSection title="Endereço">
      <p
        class="text-sm leading-7 text-toned"
        v-text="COMPANY_ADDRESS"
      />

      <p class="mt-1 text-xs text-muted">
        Informação legal da empresa.
      </p>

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
          Ver o showroom
        </UButton>
      </div>
    </InfoSection>
  </InfoPage>
</template>
