<script setup lang="ts">
// Цитаты взяты дословно из переписок; скрины обезличены: шапка чата срезана, имена замыты
const proofs = [
  {
    image: '/trust/proof-02.webp',
    quote: 'Já recebi o vestido. Muito obrigada.',
    context: 'Entrega em Luanda',
  },
  {
    image: '/trust/proof-01.webp',
    quote: 'Pode trazer os 4 para escolher 2 a 3?',
    context: 'Recebeu 4 vestidos em casa e ficou com os que gostou',
  },
  {
    image: '/trust/proof-05.webp',
    quote: 'Vivo em Benguela, como adquirir?',
    context: 'Envio para Benguela: só pagou quando o vestido chegou',
  },
  {
    image: '/trust/proof-06.webp',
    quote: 'Quando estiver debaixo do edifício ligue. Pega o elevador até ao 7.º andar.',
    context: 'Entrega até à porta',
  },
  {
    image: '/trust/proof-03.webp',
    quote: 'Qualquer novidade, gostaria que partilhasse comigo.',
    context: 'Envio para as províncias, com comprovativo no WhatsApp',
  },
  {
    image: '/trust/proof-04.webp',
    quote: 'Bom dia, quero XL. Fazem entrega?',
    context: 'Entrega no Benfica: preço e hora combinados no WhatsApp',
  },
] as const;

const isViewerOpen = ref(false);
const viewerIndex = ref(0);

const viewerImages = proofs.map(proof => ({ url: proof.image, alt: proof.context }));

const openViewer = (index: number) => {
  viewerIndex.value = index;
  isViewerOpen.value = true;
};
</script>

<template>
  <section class="mt-6 sm:mt-10">
    <h2 class="heading-section">
      Quem já comprou connosco
    </h2>

    <p class="mt-2 text-sm text-muted sm:text-base">
      Conversas reais do nosso WhatsApp, partilhadas sem os dados das clientes. Toca para ver a conversa.
    </p>

    <ul class="-mx-2 mt-5 flex snap-x gap-3 overflow-x-auto px-2 pb-1 [scrollbar-width:none] sm:mx-0 sm:gap-4 sm:px-0 [&::-webkit-scrollbar]:hidden">
      <li
        v-for="(proof, proofIndex) in proofs"
        :key="proof.image"
        class="w-[78%] shrink-0 snap-start sm:w-80"
      >
        <button
          type="button"
          :aria-label="`Ver a conversa: ${proof.context}`"
          class="flex h-full w-full cursor-pointer gap-3 rounded-xl bg-neutral-50 p-4 text-left transition hover:bg-neutral-100"
          @click="openViewer(proofIndex)"
        >
          <img
            :src="proof.image"
            alt=""
            width="560"
            height="836"
            loading="lazy"
            class="h-24 w-16 shrink-0 rounded-md border border-neutral-200 object-cover object-top"
          >

          <span class="flex min-w-0 flex-col">
            <span class="font-display text-lg leading-snug text-highlighted">
              "{{ proof.quote }}"
            </span>

            <span
              class="mt-auto pt-3 text-xs leading-5 text-muted"
              v-text="proof.context"
            />

            <span class="mt-1 flex items-center gap-1.5 text-xs text-dimmed">
              <UIcon
                name="i-simple-icons-whatsapp"
                class="size-3.5 text-success"
              />

              Cliente · WhatsApp
            </span>
          </span>
        </button>
      </li>
    </ul>

    <ProductGalleryLightbox
      v-model:open="isViewerOpen"
      :images="viewerImages"
      :startIndex="viewerIndex"
      :canZoom="false"
    />
  </section>
</template>
