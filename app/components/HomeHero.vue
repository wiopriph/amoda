<script setup lang="ts">
import { TIKTOK_FOLLOWERS_LABEL, TIKTOK_LINK } from '~/constants/contacts';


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
      <!-- Имиджевый кадр: платья с фото в каталоге нет, поэтому без ссылки и подписи -->
      <img
        src="/hero.webp"
        srcset="/hero-780.webp 780w, /hero.webp 1170w"
        sizes="(min-width: 1024px) 576px, 100vw"
        alt="Mulher com vestido longo de renda preta"
        width="1170"
        height="1533"
        fetchpriority="high"
        class="aspect-4/5 max-h-[72svh] w-full object-cover object-top lg:order-2 lg:aspect-auto lg:h-full lg:max-h-[38rem]"
      >

      <div class="absolute inset-x-0 bottom-0 flex flex-col justify-end bg-linear-to-t from-black/75 via-black/45 to-transparent px-4 pb-4 pt-24 text-white lg:static lg:justify-center lg:bg-none lg:p-12 lg:text-highlighted">
        <!-- Строка с запросом входит в h1 ради поиска, крупная фраза остаётся прежней -->
        <h1 class="font-display font-normal">
          <span class="block font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85 sm:text-[13px] lg:text-muted">
            Loja de roupas online em Angola
          </span>

          <span class="mt-2 block text-[1.75rem] leading-[1.15] tracking-tight text-balance sm:text-4xl lg:mt-3 lg:text-5xl">
            Moda feminina em Luanda. Experimenta antes de pagar.
          </span>
        </h1>

        <p class="mt-2 max-w-md text-sm text-white/85 sm:text-base lg:mt-4 lg:text-lg lg:text-muted">
          Recebes o teu pedido, provas com calma e pagas só o que gostar.
        </p>

        <UButton
          :to="{ name: 'products' }"
          size="xl"
          color="primary"
          class="mt-4 w-full justify-center max-lg:bg-white max-lg:text-neutral-950 max-lg:hover:bg-neutral-100 sm:w-fit sm:px-10 lg:mt-8"
        >
          Ver os looks
        </UButton>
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
