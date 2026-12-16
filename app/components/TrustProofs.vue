<script setup lang="ts">
// Цитаты взяты дословно из переписок; скрины обезличены: шапка чата срезана, имена замыты.
// В карточке - фрагмент `<image>-crop.webp` (560x440), целый скрин открывается по нажатию
const proofs = [
  {
    image: '/trust/proof-08.webp',
    quote: 'O vestido é lindo mesmo.',
    context: 'Só pagou quando a entregadora chegou',
  },
  {
    image: '/trust/proof-02.webp',
    quote: 'Já recebi o vestido. Muito obrigada.',
    context: 'Entrega em Luanda',
  },
  {
    image: '/trust/proof-10.webp',
    quote: 'Sim, já foi feita. Gostei.',
    context: 'Entrega feita e confirmada no WhatsApp',
  },
  {
    image: '/trust/proof-09.webp',
    quote: 'Eu também agradeço pela oferta.',
    context: 'Pagamento só à chegada da encomenda',
  },
  {
    image: '/trust/proof-01.webp',
    quote: 'Pode trazer os 4 para escolher 2 a 3?',
    context: 'Recebeu 4 vestidos em casa e ficou com os que gostou',
  },
  {
    image: '/trust/proof-03.webp',
    quote: 'Qualquer novidade, gostaria que partilhasse comigo.',
    context: 'Envio para as províncias, com comprovativo no WhatsApp',
  },
  {
    image: '/trust/proof-07.webp',
    quote: 'Pagamento de 2 vestidos, o preto e o vinho.',
    context: 'Recebeu várias cores e ficou com dois vestidos',
  },
  {
    image: '/trust/proof-05.webp',
    quote: 'Vivo em Benguela, como adquirir?',
    context: 'Envio para Benguela: só pagou quando o vestido chegou',
  },
  {
    image: '/trust/proof-11.webp',
    quote: 'Eu que agradeço.',
    context: 'Comprovativo enviado e confirmado em minutos',
  },
  {
    image: '/trust/proof-06.webp',
    quote: 'Quando estiver debaixo do edifício ligue. Pega o elevador até ao 7.º andar.',
    context: 'Entrega até à porta',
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

const cropOf = (image: string) => image.replace('.webp', '-crop.webp');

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
      Mensagens reais de clientes no nosso WhatsApp. Toca para ler a conversa.
    </p>

    <ul class="-mx-2 mt-5 flex snap-x scroll-px-2 gap-3 overflow-x-auto px-2 pb-1 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:gap-4 sm:px-0 [&::-webkit-scrollbar]:hidden">
      <li
        v-for="(proof, proofIndex) in proofs"
        :key="proof.image"
        class="w-[84%] shrink-0 snap-start sm:w-96"
      >
        <button
          type="button"
          :aria-label="`Ver a conversa: ${proof.context}`"
          class="group block w-full cursor-pointer text-left"
          @click="openViewer(proofIndex)"
        >
          <img
            :src="cropOf(proof.image)"
            :alt="`Mensagem da cliente: ${proof.quote}`"
            width="560"
            height="440"
            loading="lazy"
            class="aspect-[14/11] w-full rounded-xl border border-neutral-200 object-cover transition group-hover:opacity-90"
          >

          <span
            class="mt-2.5 block text-sm leading-5 text-muted"
            v-text="proof.context"
          />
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
