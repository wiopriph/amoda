<script setup lang="ts">
import { COMPANY_ADDRESS, FACEBOOK_LINK, INSTAGRAM_LINK, TIKTOK_LINK } from '~/constants/contacts';


const currentYear = new Date().getFullYear();

const helpLinks = [
  { label: 'Como comprar', to: { name: 'delivery' } },
  { label: 'Trocas e devoluções', to: { name: 'return-policy' } },
  { label: 'Showroom', to: { name: 'pickup-points' } },
  { label: 'Contactos', to: { name: 'contacts' } },
] as const;

const companyLinks = [
  { label: 'Sobre a Amoda', to: { name: 'about' } },
  { label: 'Blog', to: { name: 'blog' } },
  { label: 'Privacidade', to: { name: 'privacy-policy' } },
  { label: 'Termos de uso', to: { name: 'terms-of-use' } },
] as const;

const { makeWhatsappHref } = useWhatsappLink();
const whatsappHref = makeWhatsappHref(() => 'Olá! Quero falar com a Amoda.');

type FooterCategory = {
  slug: string
  name: string
  parent_id?: number | null
};

// Ссылки на категории в футере — перелинковка со всех страниц сайта
const { data: footerCategoriesResponse } = await useFetch<FooterCategory[]>('/api/categories/list');

const categoryLinks = computed(() =>
  (footerCategoriesResponse.value || [])
    .filter(category => category.parent_id)
    .map(category => ({
      label: category.name,
      to: { name: 'category-slug', params: { slug: category.slug } },
    })),
);

const linkGroups = computed(() => [
  { title: 'Loja', links: categoryLinks.value, isWide: true },
  { title: 'Ajuda', links: helpLinks, isWide: false },
  { title: 'Amoda', links: companyLinks, isWide: false },
].filter(linkGroup => linkGroup.links.length));

const socialLinks = computed(() => [
  { label: 'TikTok', icon: 'i-simple-icons-tiktok', to: TIKTOK_LINK },
  { label: 'Instagram', icon: 'i-simple-icons-instagram', to: INSTAGRAM_LINK },
  { label: 'Facebook', icon: 'i-simple-icons-facebook', to: FACEBOOK_LINK },
  { label: 'WhatsApp', icon: 'i-simple-icons-whatsapp', to: whatsappHref.value },
]);
</script>

<template>
  <footer class="border-t border-neutral-100 bg-white">
    <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div class="grid gap-10 lg:grid-cols-[1.2fr_2fr] lg:gap-16">
        <div>
          <NuxtLink
            :to="{ name: 'index' }"
            aria-label="Amoda"
            class="inline-flex transition hover:opacity-70"
          >
            <NuxtImg
              src="/logo.svg"
              alt="Amoda"
              class="h-8 w-auto"
            />
          </NuxtLink>

          <p class="mt-4 max-w-xs text-sm leading-6 text-muted">
            Experimenta antes de pagar. Paga só o que gostar.
          </p>

          <div class="-ml-2.5 mt-4 flex items-center">
            <a
              v-for="socialLink in socialLinks"
              :key="socialLink.label"
              :href="socialLink.to"
              :aria-label="socialLink.label"
              target="_blank"
              rel="noopener noreferrer"
              class="flex size-10 items-center justify-center text-toned transition hover:text-highlighted"
            >
              <UIcon
                :name="socialLink.icon"
                class="size-5"
              />
            </a>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-[2fr_1fr_1fr]">
          <nav
            v-for="linkGroup in linkGroups"
            :key="linkGroup.title"
            :aria-label="linkGroup.title"
            :class="linkGroup.isWide ? 'col-span-2 sm:col-span-1' : ''"
          >
            <h2
              class="heading-block"
              v-text="linkGroup.title"
            />

            <ul
              :class="linkGroup.isWide ? 'grid grid-cols-2 gap-x-6' : ''"
              class="mt-3 text-sm"
            >
              <li
                v-for="link in linkGroup.links"
                :key="link.label"
              >
                <NuxtLink
                  :to="link.to"
                  class="block py-1.5 text-muted transition hover:text-highlighted"
                >
                  {{ link.label }}
                </NuxtLink>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div class="mt-10 flex flex-col gap-1 border-t border-neutral-100 pt-5 text-xs text-dimmed sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {{ currentYear }} Amoda. Todos os direitos reservados.
        </p>

        <p v-text="COMPANY_ADDRESS" />
      </div>
    </div>
  </footer>
</template>
