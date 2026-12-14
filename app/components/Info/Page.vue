<script setup lang="ts">
// Каркас служебной страницы: узкая колонка, шапка, разделы и строка WhatsApp в конце
defineProps<{
  title: string
  lead?: string
  note?: string
  facts?: string[]
  whatsappHref?: string
  whatsappLabel?: string
}>();
</script>

<template>
  <UPage>
    <UPageBody class="mx-auto mt-4 max-w-3xl space-y-0 px-2 pb-10 sm:mt-8 sm:px-6 lg:px-8">
      <header>
        <h1
          class="heading-page"
          v-text="title"
        />

        <p
          v-if="lead"
          class="mt-3 text-base leading-7 text-muted sm:text-lg"
          v-text="lead"
        />

        <ul
          v-if="facts?.length"
          class="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-toned"
        >
          <li
            v-for="fact in facts"
            :key="fact"
            class="flex items-center gap-1.5"
          >
            <UIcon
              name="i-lucide-check"
              class="size-4 text-dimmed"
            />

            {{ fact }}
          </li>
        </ul>

        <p
          v-if="note"
          class="mt-4 text-xs text-dimmed"
          v-text="note"
        />

        <div
          v-if="$slots.actions"
          class="mt-6 grid gap-3 sm:flex sm:flex-wrap"
        >
          <slot name="actions" />
        </div>
      </header>

      <div class="mt-10 space-y-12">
        <slot />
      </div>

      <WhatsappRow
        v-if="whatsappHref"
        :href="whatsappHref"
        :label="whatsappLabel || 'Falar no WhatsApp'"
        class="mt-12 border-y border-neutral-100"
      />
    </UPageBody>
  </UPage>
</template>
