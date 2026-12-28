<script setup lang="ts">
import type { FunctionalComponent } from 'vue';
import type { RouteLocationRaw } from 'vue-router';
import { NuxtLink } from '#components';


type SeoCategory = {
  slug: string
};

type TextPart = string | { label: string, to: RouteLocationRaw | null };

const props = defineProps<{
  categories: SeoCategory[]
}>();

// Категорию могут выключить или переименовать в админке: тогда слово остаётся текстом, а не битой ссылкой
const categoryLink = (label: string, slug: string): TextPart => ({
  label,
  to: props.categories.some(category => category.slug === slug) ?
    { name: 'category-slug', params: { slug } } :
    null,
});

const pageLink = (label: string, to: RouteLocationRaw): TextPart => ({ label, to });

const paragraphs = computed<TextPart[][]>(() => [
  [
    'A Amoda é uma loja de roupas online em Angola, com showroom em Luanda. Vendemos moda feminina: ',
    categoryLink('vestidos', 'vestidos'),
    ', ',
    categoryLink('vestidos longos', 'vestidos-longos'),
    ' para festas e casamentos, ',
    categoryLink('vestidos curtos', 'vestidos-curtos'),
    ' para o dia a dia, ',
    categoryLink('blusas', 'blusas'),
    ', ',
    categoryLink('conjuntos', 'conjunto-feminino'),
    ', ',
    categoryLink('macacões', 'macacoes'),
    ' e ',
    categoryLink('lingerie', 'roupa-intima'),
    '. Cada peça tem fotos, preço em kwanzas e os tamanhos disponíveis. Vê também todas as ',
    categoryLink('roupas femininas', 'roupas-femininas'),
    ' num só lugar.',
  ],
  [
    'Compras sem pagamento antecipado. Escolhes as peças no site, envias o pedido em menos de um minuto e a nossa equipa confirma tudo pelo WhatsApp. Depois experimentas em casa, com o estafeta à espera, ou no ',
    pageLink('showroom em Luanda', { name: 'pickup-points' }),
    '. Pagas só o que gostares, em dinheiro, por transferência ou TPA, e o que não servir não levas. Vê ',
    pageLink('como comprar', { name: 'delivery' }),
    ' passo a passo.',
  ],
  [
    'Entregamos em Luanda e enviamos para as províncias; o custo da entrega é combinado contigo antes de a encomenda sair. As ',
    pageLink('trocas e devoluções', { name: 'return-policy' }),
    ' seguem a nossa política. Por higiene, a roupa interior não se experimenta nem se devolve. Tens dúvidas sobre o tamanho? Consulta a ',
    pageLink('tabela de tamanhos', '/blog/tabela-de-tamanhos-roupa-feminina'),
    ' ou ',
    pageLink('fala connosco', { name: 'contacts' }),
    ' pelo WhatsApp.',
  ],
]);

// Текст и ссылки идут подряд без пробелов между узлами, в шаблоне этого без лишних пробелов не записать
const ParagraphText: FunctionalComponent<{ parts: TextPart[] }> = paragraphProps =>
  paragraphProps.parts.map((part) => {
    if (typeof part === 'string') {
      return part;
    }

    if (!part.to) {
      return part.label;
    }

    return h(
      NuxtLink,
      { to: part.to, class: 'text-toned underline underline-offset-4 transition hover:text-highlighted' },
      () => part.label,
    );
  });

ParagraphText.props = ['parts'];
</script>

<template>
  <div class="max-w-3xl space-y-3 text-xs leading-6 text-muted sm:text-sm">
    <p
      v-for="(paragraph, paragraphIndex) in paragraphs"
      :key="paragraphIndex"
    >
      <ParagraphText :parts="paragraph" />
    </p>
  </div>
</template>
