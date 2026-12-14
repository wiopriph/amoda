<script setup lang="ts">
// ::whatsapp-cta{text="Falar no WhatsApp"} — кнопка wa.me внутри статьи блога
// с UTM: utm_source=blog&utm_medium=article&utm_campaign=<slug статьи>
const props = withDefaults(defineProps<{
  text?: string
  message?: string
}>(), {
  text: 'Falar no WhatsApp',
  message: 'Olá! Li o artigo no blog da Amoda e preciso de ajuda para escolher.',
});

const route = useRoute();
const articleSlug = computed(() => String(route.params.slug || 'blog'));

const { makeWhatsappHref } = useWhatsappLink();
const baseHref = makeWhatsappHref(() => props.message);

const href = computed(() => {
  const utm = new URLSearchParams([
    ['utm_source', 'blog'],
    ['utm_medium', 'article'],
    ['utm_campaign', articleSlug.value],
  ]);

  return `${baseHref.value}&${utm.toString()}`;
});
</script>

<template>
  <WhatsappRow
    :href="href"
    :label="text"
    class="not-prose my-8 border-y border-neutral-100"
  />
</template>
