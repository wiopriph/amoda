<script setup lang="ts">
import { formatPrice } from '~/utils/formatPrice';
import { TIKTOK_FOLLOWERS_LABEL, TIKTOK_LINK } from '~/constants/contacts';
import type { HeroLook } from '~/utils/homeHero';


defineProps<{
  look?: HeroLook | null
}>();

// Факты о магазине: подтверждают, что он настоящий. Число заказов добавим, когда его будет не стыдно показать
const HERO_FACTS = [
  { icon: 'i-simple-icons-tiktok', label: `${TIKTOK_FOLLOWERS_LABEL} seguidoras no TikTok`, href: TIKTOK_LINK },
  { icon: 'i-lucide-map-pin', label: 'Showroom em Luanda', href: null },
  { icon: 'i-lucide-wallet', label: 'Pagas só depois de provar', href: null },
] as const;
</script>

<template>
  <section>
    <!-- На телефоне текст лежит поверх фото, с lg фото и текст стоят рядом -->
    <div class="relative overflow-hidden rounded-2xl bg-neutral-100 lg:grid lg:grid-cols-2 lg:bg-neutral-50">
      <NuxtLink
        v-if="look"
        :to="{ name: 'product-slug', params: { slug: look.slug } }"
        :aria-label="look.title"
        class="block lg:order-2"
      >
        <img
          :src="look.image"
          :alt="look.title"
          fetchpriority="high"
          class="aspect-4/5 max-h-[72svh] w-full object-cover object-top lg:aspect-auto lg:h-full lg:max-h-[38rem]"
        >
      </NuxtLink>

      <div
        :class="look
          ? 'pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/45 to-transparent px-4 pb-4 pt-24 text-white lg:pointer-events-auto lg:static lg:bg-none lg:p-12 lg:text-highlighted'
          : 'p-5 lg:p-12'"
        class="flex flex-col justify-end lg:justify-center"
      >
        <h1 class="font-display text-[1.75rem] font-normal leading-[1.15] tracking-tight text-balance sm:text-4xl lg:text-5xl">
          Moda feminina em Luanda. Experimenta antes de pagar.
        </h1>

        <p
          :class="look ? 'text-white/85 lg:text-muted' : 'text-muted'"
          class="mt-2 max-w-md text-sm sm:text-base lg:mt-4 lg:text-lg"
        >
          Recebes o teu pedido, provas com calma e pagas só o que gostar.
        </p>

        <UButton
          :to="{ name: 'products' }"
          size="xl"
          color="primary"
          :class="{ 'max-lg:bg-white max-lg:text-neutral-950 max-lg:hover:bg-neutral-100': look }"
          class="pointer-events-auto mt-4 w-full justify-center sm:w-fit sm:px-10 lg:mt-8"
        >
          Ver os looks
        </UButton>

        <NuxtLink
          v-if="look"
          :to="{ name: 'product-slug', params: { slug: look.slug } }"
          class="mt-8 hidden w-fit text-sm text-muted underline-offset-4 hover:text-highlighted hover:underline lg:block"
        >
          Na foto: {{ look.title }} · {{ formatPrice(look.price) }}
        </NuxtLink>
      </div>
    </div>

    <ul class="mt-4 flex flex-wrap gap-x-6 gap-y-2 px-2 text-xs text-toned sm:px-0 sm:text-sm">
      <li
        v-for="heroFact in HERO_FACTS"
        :key="heroFact.label"
      >
        <component
          :is="heroFact.href ? 'a' : 'span'"
          :href="heroFact.href || undefined"
          :target="heroFact.href ? '_blank' : undefined"
          :rel="heroFact.href ? 'noopener noreferrer' : undefined"
          :class="heroFact.href ? 'underline-offset-4 hover:text-highlighted hover:underline' : ''"
          class="flex items-center gap-1.5"
        >
          <UIcon
            :name="heroFact.icon"
            class="size-4 shrink-0 text-highlighted"
          />

          <span v-text="heroFact.label" />
        </component>
      </li>
    </ul>
  </section>
</template>
