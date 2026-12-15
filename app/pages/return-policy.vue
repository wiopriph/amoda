<script setup lang="ts">
definePageMeta({ name: 'return-policy' });

const title = 'Trocas e devoluções na Amoda | Experimenta antes de pagar';
const description = 'Conhece a política de trocas e devoluções da Amoda em Luanda. Experimenta antes de pagar, leva só o que gostares e vê as regras após a compra.';

useHead(() => ({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    ...buildPageOgImageMeta('return-policy', 'Amoda - trocas e devoluções'),
  ],
  link: [
    { rel: 'canonical', href: 'https://amoda.ao/return-policy' },
  ],
}));

const facts = [
  'Experimenta primeiro',
  'Paga só o que levar',
  'Troca possível em até 7 dias',
];

const rules = [
  {
    title: 'Prazo de 7 dias',
    text: 'Depois de levares a peça, podes pedir troca ou devolução em até 7 dias.',
  },
  {
    title: 'Produto sem uso',
    text: 'A peça precisa estar sem uso, em condição original, com etiqueta, embalagem e acessórios.',
  },
  {
    title: 'Itens que não aceitamos',
    text: 'Não aceitamos devolução de roupa interior, itens de higiene pessoal, produtos Final Sale, peças usadas, danificadas ou alteradas.',
  },
  {
    title: 'Reembolso',
    text: 'Se a devolução for aprovada, o valor será devolvido conforme o método usado no ponto. O prazo normal é de 5 a 10 dias úteis.',
  },
  {
    title: 'Produto errado ou com defeito',
    text: 'Se receberes algo errado ou com defeito, contacta-nos em até 24 horas após o levantamento e envia fotos.',
  },
];

const { makeWhatsappHref } = useWhatsappLink();

const whatsappHref = makeWhatsappHref(() => 'Olá! Preciso de ajuda com troca ou devolução na Amoda.');
</script>

<template>
  <InfoPage
    :facts="facts"
    :whatsappHref="whatsappHref"
    title="Trocas e devoluções"
    lead="Na Amoda, podes experimentar antes de pagar. Se não gostares na prova — em casa ou no showroom — não levas e não pagas."
    whatsappLabel="Pedir troca ou devolução no WhatsApp"
  >
    <InfoSection title="Antes de pagar">
      <p class="text-sm leading-7 text-muted sm:text-base">
        Antes de pagar, podes ver, tocar e experimentar as peças. Se não servir, não ficar bem ou não gostares, basta recusar no local.
      </p>
    </InfoSection>

    <InfoSection title="Regras depois da compra">
      <InfoEntries :entries="rules" />
    </InfoSection>

    <InfoSection title="Como pedir troca ou devolução">
      <p class="text-sm leading-7 text-muted sm:text-base">
        Entra em contacto e informa o número da escolha. A nossa equipa vai orientar os próximos passos.
      </p>
    </InfoSection>
  </InfoPage>
</template>
