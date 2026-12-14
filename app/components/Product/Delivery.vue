<script setup lang="ts">
defineProps<{
  whatsappHref: string
}>();

const DELIVERY_OPTIONS = [
  { icon: 'i-lucide-map-pin', title: 'Levantar no showroom', note: 'Grátis' },
  { icon: 'i-lucide-truck', title: 'Entrega em Luanda', note: 'Taxa conforme a zona' },
  { icon: 'i-lucide-package', title: 'Envio para as províncias', note: 'Com comprovativo' },
];
</script>

<template>
  <div>
    <div class="flex items-baseline justify-between gap-3">
      <h2 class="heading-block">
        Como receber
      </h2>

      <NuxtLink
        :to="{ name: 'delivery' }"
        class="text-sm text-muted underline underline-offset-4 transition hover:text-highlighted"
      >
        Saber mais
      </NuxtLink>
    </div>

    <ul class="mt-1.5 divide-y divide-neutral-100 border-b border-neutral-100">
      <li
        v-for="deliveryOption in DELIVERY_OPTIONS"
        :key="deliveryOption.title"
        class="flex items-center gap-3 py-3"
      >
        <UIcon
          :name="deliveryOption.icon"
          class="size-5 shrink-0 text-highlighted"
        />

        <span class="min-w-0 flex-1 text-sm text-highlighted">
          {{ deliveryOption.title }}
        </span>

        <span class="shrink-0 text-xs text-muted">
          {{ deliveryOption.note }}
        </span>
      </li>

      <li>
        <a
          :href="whatsappHref"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex items-center gap-3 py-3"
        >
          <UIcon
            name="i-simple-icons-whatsapp"
            class="size-5 shrink-0 text-success"
          />

          <span class="min-w-0 flex-1 text-sm text-highlighted">
            Perguntar no WhatsApp
          </span>

          <UIcon
            name="i-lucide-chevron-right"
            class="size-4 shrink-0 text-dimmed transition group-hover:translate-x-0.5 group-hover:text-highlighted"
          />
        </a>
      </li>
    </ul>
  </div>
</template>
