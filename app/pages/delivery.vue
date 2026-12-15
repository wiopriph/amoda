<script setup lang="ts">
definePageMeta({ name: 'delivery' });

const title = 'Como comprar roupa online na Amoda | Experimenta antes de pagar';
const description = 'Vê como comprar moda feminina online em Luanda na Amoda: envias o pedido no site sem pagar, experimentas em casa ou no showroom e pagas só pelo que gostar.';

const faqEntries = [
  {
    question: 'Preciso pagar antes?',
    answer: 'Não. Escolhes online e pagas apenas se gostares da peça depois de experimentar.',
  },
  {
    question: 'Posso escolher várias peças?',
    answer: 'Sim. Podes escolher várias peças e levar apenas as que gostares.',
  },
  {
    question: 'E se nada servir?',
    answer: 'Tudo bem. Se nada servir ou agradar, não precisas de comprar.',
  },
  {
    question: 'Como sei quando posso experimentar?',
    answer: 'A nossa equipa entra em contacto pelo WhatsApp para confirmar os detalhes.',
  },
  {
    question: 'Preciso de criar conta para fazer o pedido?',
    answer: 'Não é obrigatório. Podes continuar só com o número de telefone. Entrando com o código recebido por SMS, acompanhas o estado do pedido na tua conta e usas os cupões de desconto disponíveis.',
  },
  {
    question: 'Onde fica o showroom?',
    answer: 'Na página do showroom encontras o endereço, o horário e os contactos.',
  },
];

useHead(() => ({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    ...buildPageOgImageMeta('delivery', 'Amoda - experimenta antes de pagar'),
  ],
  link: [
    { rel: 'canonical', href: 'https://amoda.ao/delivery' },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqEntries.map((faqEntry) => ({
          '@type': 'Question',
          name: faqEntry.question,
          acceptedAnswer: { '@type': 'Answer', text: faqEntry.answer },
        })),
      }),
    },
  ],
}));

const valueCards = [
  {
    title: 'Provas primeiro',
    text: 'Vês o tamanho, o tecido e como a peça te fica antes de decidir.',
  },
  {
    title: 'Paga só o que gostar',
    text: 'Se uma peça não servir ou não agradar, simplesmente não a levas.',
  },
  {
    title: 'Sem risco desnecessário',
    text: 'Nada de pagar online por uma peça que ainda não viste ao vivo.',
  },
  {
    title: 'Ajuda no WhatsApp',
    text: 'Se tiveres dúvidas sobre tamanho, ponto ou escolha, fala connosco pelo WhatsApp.',
  },
];

const purchaseSteps = [
  {
    title: 'Escolhe as peças',
    text: 'Vê os produtos no site e adiciona à tua escolha as peças que queres experimentar.',
  },
  {
    title: 'Envia o pedido no site',
    text: 'Leva menos de um minuto: indicas o número de telefone e escolhes onde experimentar — no showroom em Luanda (grátis) ou com entrega ao domicílio. Não precisas de pagar online.',
  },
  {
    title: 'Nós confirmamos',
    text: 'A nossa equipa fala contigo no WhatsApp para confirmar a disponibilidade, o horário e, na entrega, o custo até à tua morada.',
  },
  {
    title: 'Experimenta',
    text: 'Em casa, com o estafeta à espera, ou no showroom, com calma em frente ao espelho.',
  },
  {
    title: 'Paga só o que levar',
    text: 'Gostaste? Levas e pagas em dinheiro, transferência ou TPA. Não gostaste? Sem problema, não precisas de levar.',
  },
];

const infoCards = [
  {
    title: 'A escolha não é compra obrigatória',
    text: 'Selecionar significa que queres experimentar. Só pagas se decidires levar.',
  },
  {
    title: 'Confirmação pelo WhatsApp',
    text: 'Depois do pedido, a nossa equipa entra em contacto para confirmar disponibilidade e detalhes.',
  },
  {
    title: 'Produtos ficam separados por tempo limitado',
    text: 'Informamos no WhatsApp até quando a tua escolha estará disponível.',
  },
  {
    title: 'Confere tudo antes de pagar',
    text: 'Vê tamanho, cor, tecido e estado da peça antes de finalizar a compra.',
  },
  {
    title: 'Conta e cupões',
    text: 'Entra com o teu número ao fazer o pedido para acompanhar o estado na tua conta e usar os cupões de desconto disponíveis.',
  },
  {
    title: 'Trocas e devoluções',
    text: 'Depois de comprar, trocas e devoluções seguem a nossa política oficial.',
  },
];

const accordionItems = faqEntries.map((faqEntry) => ({
  label: faqEntry.question,
  content: faqEntry.answer,
}));

const blogGuideTo = '/blog/como-funciona-experimenta-antes-de-pagar';

const { makeWhatsappHref } = useWhatsappLink();
const whatsappHref = makeWhatsappHref(() => 'Olá! Quero falar com a Amoda sobre como experimentar antes de pagar.');
</script>

<template>
  <InfoPage
    :whatsappHref="whatsappHref"
    title="Escolhe online. Experimenta antes de pagar."
    lead="Na Amoda escolhes as peças pelo site, envias o pedido em menos de um minuto e experimentas antes de decidir — em casa ou no nosso showroom em Luanda. Pagas apenas pelo que gostares."
    whatsappLabel="Tirar dúvidas no WhatsApp"
  >
    <template #actions>
      <UButton
        :to="{ name: 'products' }"
        size="xl"
        color="primary"
        class="justify-center"
      >
        Ver a coleção
      </UButton>

      <UButton
        :to="{ name: 'pickup-points' }"
        size="xl"
        variant="outline"
        class="justify-center"
      >
        Ver o showroom
      </UButton>
    </template>

    <InfoSection title="Como funciona">
      <InfoEntries
        :entries="purchaseSteps"
        isNumbered
      />

      <p class="mt-4 text-sm leading-6 text-muted">
        Queres ver cada passo com imagens do site?

        <NuxtLink
          :to="blogGuideTo"
          class="font-medium text-highlighted underline underline-offset-4"
        >
          Vê o guia passo a passo no blog
        </NuxtLink>.
      </p>
    </InfoSection>

    <InfoSection
      title="Comprar roupa online sem medo"
      lead="Sabemos que roupa pode ficar diferente no corpo. Por isso não precisas de pagar antes de experimentar."
    >
      <InfoEntries :entries="valueCards" />
    </InfoSection>

    <InfoSection title="Informações importantes">
      <InfoEntries :entries="infoCards" />

      <NuxtLink
        :to="{ name: 'return-policy' }"
        class="group mt-4 inline-flex items-center gap-1 text-sm font-medium text-highlighted underline-offset-4 hover:underline"
      >
        Ver política de trocas

        <UIcon
          name="i-lucide-arrow-right"
          class="size-4 transition group-hover:translate-x-0.5"
        />
      </NuxtLink>
    </InfoSection>

    <InfoSection title="Dúvidas frequentes">
      <UAccordion :items="accordionItems" />
    </InfoSection>
  </InfoPage>
</template>
