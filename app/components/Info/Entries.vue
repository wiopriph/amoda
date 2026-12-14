<script setup lang="ts">
export type InfoEntry = {
  title: string
  text?: string
  items?: string[]
};

defineProps<{
  entries: InfoEntry[]
  isNumbered?: boolean
}>();
</script>

<template>
  <component
    :is="isNumbered ? 'ol' : 'ul'"
    class="divide-y divide-neutral-100 border-y border-neutral-100"
  >
    <li
      v-for="(entry, entryIndex) in entries"
      :key="entry.title"
      class="flex gap-4 py-4 sm:gap-5"
    >
      <span
        v-if="isNumbered"
        class="w-6 shrink-0 font-display text-2xl leading-none text-dimmed"
        v-text="entryIndex + 1"
      />

      <div class="min-w-0 flex-1 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-6">
        <h3
          class="heading-item"
          v-text="entry.title"
        />

        <div class="mt-1 text-sm leading-6 text-muted sm:mt-0">
          <p
            v-if="entry.text"
            v-text="entry.text"
          />

          <ul
            v-if="entry.items?.length"
            :class="entry.text ? 'mt-2' : ''"
            class="list-disc space-y-1 pl-4 marker:text-neutral-300"
          >
            <li
              v-for="item in entry.items"
              :key="item"
              v-text="item"
            />
          </ul>
        </div>
      </div>
    </li>
  </component>
</template>
