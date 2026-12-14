<script setup lang="ts">
const props = defineProps<{
  url: string
  productName: string
}>();

const shareText = computed(() => (props.productName ? `Vê ${props.productName} na Amoda` : 'Vê este produto na Amoda'));

const shareLinks = computed(() => {
  const encodedUrl = encodeURIComponent(props.url);

  return [
    {
      ariaLabel: 'Partilhar no WhatsApp',
      icon: 'i-simple-icons-whatsapp',
      to: `https://wa.me/?text=${encodeURIComponent(`${shareText.value} ${props.url}`)}`,
    },
    {
      ariaLabel: 'Partilhar no Facebook',
      icon: 'i-simple-icons-facebook',
      to: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      ariaLabel: 'Partilhar no X',
      icon: 'i-simple-icons-x',
      to: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodeURIComponent(shareText.value)}`,
    },
  ];
});

const toast = useToast();

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(props.url);

    toast.add({
      title: 'Link copiado',
      color: 'success',
    });
  } catch {
    toast.add({
      title: 'Não foi possível copiar',
      description: 'Copie o link pela barra do navegador.',
      color: 'error',
    });
  }
};
</script>

<template>
  <div class="flex items-center justify-between gap-4 border-b border-neutral-100 pb-4">
    <h2 class="heading-block">
      Partilhar
    </h2>

    <div class="-mr-2 flex items-center">
      <UButton
        v-for="shareLink in shareLinks"
        :key="shareLink.icon"
        :to="shareLink.to"
        :aria-label="shareLink.ariaLabel"
        :icon="shareLink.icon"
        variant="ghost"
        size="lg"
        target="_blank"
        rel="noopener noreferrer"
        square
      />

      <span class="mx-1.5 h-5 w-px bg-neutral-200" />

      <UButton
        aria-label="Copiar link do produto"
        icon="i-lucide-link"
        variant="ghost"
        size="lg"
        square
        @click="copyLink"
      />
    </div>
  </div>
</template>
