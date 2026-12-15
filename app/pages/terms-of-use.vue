<script setup lang="ts">
definePageMeta({ name: 'terms-of-use' });

const title = 'Termos de Uso da Amoda | Escolhas online sem pagamento antecipado';
const description = 'Termos de Uso da Amoda | Escolhas online sem pagamento antecipado';

useHead(() => ({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    ...buildPageOgImageMeta('terms-of-use', 'Amoda - termos de uso'),
  ],
  link: [
    { rel: 'canonical', href: 'https://amoda.ao/terms-of-use' },
  ],
}));

const facts = [
  'Escolher online',
  'Sem pagamento antecipado',
  'Confirmamos via WhatsApp',
];

const sections = [
  {
    title: 'Como funciona',
    text: 'Podes navegar, escolher produtos e enviar a tua escolha sem criar conta. Se preferires, entra com o teu número de telefone para acompanhar os pedidos e usar cupões.',
    items: [
      'Adicionar produtos ao carrinho',
      'Fazer pedido sem pagar',
      'Escolher showroom ou entrega ao domicílio',
    ],
  },
  {
    title: 'O teu compromisso',
    text: 'Deves fornecer dados corretos para que possamos processar o pedido.',
    items: [
      'Nome e telefone válidos',
      'Usar os teus próprios dados',
      'Responder quando contactarmos',
    ],
  },
  {
    title: 'Pedidos',
    text: 'Um pedido é uma intenção de compra. Podemos confirmar ou cancelar se houver problemas.',
    items: [
      'Confirmamos via WhatsApp',
      'Podemos cancelar por erro ou indisponibilidade',
    ],
  },
  {
    title: 'Preços',
    text: 'Tentamos manter tudo correto, mas podemos corrigir erros se acontecerem.',
    items: [
      'Atualização de preços',
      'Cancelamento em caso de erro',
      'Cupões têm condições e validade próprias',
    ],
  },
  {
    title: 'Uso da plataforma',
    text: 'Usa a Amoda de forma normal e legal.',
    items: [
      'Não usar para fraude',
      'Não tentar hackear',
      'Não abusar do sistema',
    ],
  },
];

const { makeWhatsappHref } = useWhatsappLink();

const whatsappHref = makeWhatsappHref(() => 'Olá! Tenho uma dúvida sobre os termos de uso da Amoda.');
</script>

<template>
  <InfoPage
    :facts="facts"
    :whatsappHref="whatsappHref"
    title="Termos de Uso"
    lead="Usas a Amoda para escolher roupas, selecionar sem pagar e experimentar antes de decidir. Nós usamos os teus dados apenas para processar o pedido e falar contigo."
    whatsappLabel="Tirar dúvidas no WhatsApp"
  >
    <InfoEntries :entries="sections" />
  </InfoPage>
</template>
