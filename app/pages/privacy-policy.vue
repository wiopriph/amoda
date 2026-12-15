<script setup lang="ts">
import { COMPANY_ADDRESS } from '~/constants/contacts';


definePageMeta({ name: 'privacy-policy' });

const title = 'Política de Privacidade da Amoda | Dados de escolhas e WhatsApp';
const description = 'Vê como a Amoda usa dados pessoais para escolhas online, confirmação pelo WhatsApp, showroom e apoio ao cliente.';

useHead(() => ({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    ...buildPageOgImageMeta('privacy-policy', 'Amoda - política de privacidade'),
  ],
  link: [
    { rel: 'canonical', href: 'https://amoda.ao/privacy-policy' },
  ],
}));

const facts = [
  'Sem cadastro obrigatório',
  'Usamos o WhatsApp para confirmar',
  'Dados usados só para o pedido',
];

const sections = [
  {
    title: 'Quem somos',
    text: 'A Amoda é a responsável pelo website e pelo tratamento dos dados usados para escolhas online.',
    items: [`Endereço: ${COMPANY_ADDRESS}`],
  },
  {
    title: 'Dados que recolhemos',
    text: 'Não pedimos dados desnecessários. No checkout, recolhemos apenas o necessário para processar a tua escolha.',
    items: [
      'Nome',
      'Número de telefone / WhatsApp',
      'Itens escolhidos e forma de receber (showroom ou entrega)',
      'Se criares conta: o código de entrada enviado por SMS, o histórico de pedidos, os favoritos e os cupões',
    ],
  },
  {
    title: 'Como usamos os dados',
    text: 'Usamos os teus dados para confirmar a escolha, preparar as peças, falar contigo no WhatsApp, gerir a tua conta (se a criares) e prestar apoio ao cliente.',
    items: [],
  },
  {
    title: 'Partilha de dados',
    text: 'Não vendemos os teus dados. Só partilhamos informações quando for necessário para cumprir o pedido ou quando a lei exigir. Para enviar o código de entrada usamos um fornecedor técnico de SMS.',
    items: [],
  },
  {
    title: 'Por quanto tempo guardamos',
    text: 'Guardamos os dados pelo tempo necessário para gerir a escolha, apoio ao cliente e obrigações legais. Depois, os dados podem ser eliminados ou anonimizados.',
    items: [],
  },
  {
    title: 'Segurança',
    text: 'Aplicamos medidas razoáveis para proteger os teus dados contra acesso não autorizado, perda ou alteração.',
    items: [],
  },
  {
    title: 'Os teus direitos',
    text: 'Podes pedir informação, correção ou eliminação dos teus dados, quando aplicável. Para isso, fala connosco no WhatsApp.',
    items: [],
  },
  {
    title: 'Menores',
    text: 'A Amoda não é destinada a menores. Se acreditas que recebemos dados de um menor, contacta-nos para resolvermos.',
    items: [],
  },
  {
    title: 'Links externos',
    text: 'O nosso site pode ter links para outros websites, como WhatsApp, TikTok, Facebook ou Google Maps. Não controlamos as políticas desses serviços.',
    items: [],
  },
  {
    title: 'Alterações',
    text: 'Podemos atualizar esta política quando necessário. A versão nova entra em vigor quando for publicada no site.',
    items: [],
  },
];

const { makeWhatsappHref } = useWhatsappLink();

const whatsappHref = makeWhatsappHref(() => 'Olá! Preciso de ajuda com privacidade ou dados pessoais na Amoda.');
</script>

<template>
  <InfoPage
    :facts="facts"
    :whatsappHref="whatsappHref"
    title="Política de Privacidade"
    lead="A Amoda usa apenas os dados necessários para receber a tua escolha, falar contigo no WhatsApp e preparar as tuas peças."
    note="Atualizado em 09/01/2026"
    whatsappLabel="Perguntar sobre os meus dados no WhatsApp"
  >
    <InfoSection title="O mais importante">
      <p class="text-sm leading-7 text-muted sm:text-base">
        Não precisas de criar conta para usar a Amoda. Quando confirmas uma escolha, pedimos apenas o teu nome e WhatsApp para confirmar o pedido e combinar a experimentação.
      </p>
    </InfoSection>

    <InfoEntries :entries="sections" />
  </InfoPage>
</template>
