import { getCompactSchedule, type OpeningHours } from './openingHours';


export const LLMS_SITE_URL = 'https://amoda.ao';

// Сколько новинок идёт в короткий llms.txt; весь каталог - в llms-full.txt
export const LLMS_INDEX_PRODUCTS = 30;

export type LlmsCategory = { name: string; slug: string };

export type LlmsProduct = { title: string; slug: string; price: number; colors: string[] };

export type LlmsArticle = {
  path: string
  title: string
  description: string
  faq: { q: string; a: string }[]
};

export type LlmsOffice = {
  name: string
  address?: string | null
  phone?: string | null
  mapUrl?: string | null
  'opening_hours'?: OpeningHours | null
};

export type LlmsContacts = {
  phone: string
  email: string
  address: string
  mapLink: string
  socials: { label: string; href: string }[]
};

export type LlmsData = {
  contacts: LlmsContacts
  categories: LlmsCategory[]
  products: LlmsProduct[]
  // Сколько товаров в каталоге всего: в короткий файл попадают не все
  totalProducts: number
  articles: LlmsArticle[]
  offices: LlmsOffice[]
};

const priceFormatter = new Intl.NumberFormat('pt-AO');

const formatKwanza = (price: number) => `${priceFormatter.format(price)} Kz`;

const formatPhone = (digits: string) => digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{3})$/, '+$1 $2 $3 $4');

const section = (title: string, lines: string[]) => (lines.length ? `## ${title}\n\n${lines.join('\n')}\n` : '');

const SUMMARY = `# Amoda

> Loja online de roupa feminina em Luanda, Angola. Escolhes as peças no site sem pagar, experimentas em casa ou no showroom e pagas só o que levares - em dinheiro, por transferência ou TPA.

A Amoda vende vestidos, macacões, blusas, conjuntos e roupa interior para mulher. Não há pagamento online: o pedido feito no site é confirmado pela equipa no WhatsApp e pago só na entrega ou no showroom.
`;

const KEY_FACTS = [
  '- Idioma do site: português (pt-AO). Preços em kwanzas (AOA, Kz)',
  '- Pedido sem pagamento antecipado: escolhes no site, a equipa confirma disponibilidade e horário pelo WhatsApp',
  '- Prova antes de pagar: em casa, com o estafeta à espera, ou no showroom em Luanda. Levas só o que gostares',
  '- Exceção: roupa interior não se experimenta nem se devolve, por higiene',
  '- Pagamento na entrega ou no showroom: dinheiro, transferência ou TPA',
  '- Levantamento e prova no showroom são grátis; o custo da entrega ao domicílio é combinado no WhatsApp antes de a encomenda sair',
  '- Envio para as províncias de Angola, combinado no WhatsApp',
  '- Depois da compra: troca ou devolução em até 7 dias, com a peça sem uso e com etiqueta. Produto errado ou com defeito: avisar em até 24 horas',
  '- Conta não é obrigatória: basta o número de telefone. Quem entra com o código por SMS acompanha o pedido e usa cupões',
];

const HOW_TO_ORDER = [
  '1. Escolhe as peças no site e adiciona-as à tua escolha',
  '2. Envia o pedido com o teu número de telefone e escolhe showroom ou entrega ao domicílio',
  '3. A equipa fala contigo no WhatsApp para confirmar disponibilidade, horário e custo de entrega',
  '4. Experimentas as peças em casa ou no showroom',
  '5. Pagas só o que decidires levar',
];

const contactLines = ({ phone, email, address, mapLink, socials }: LlmsContacts) => [
  `- Telefone: ${formatPhone(phone)}`,
  `- WhatsApp: https://wa.me/${phone}`,
  `- E-mail: ${email}`,
  `- Morada: ${address}`,
  `- Google Maps: ${mapLink}`,
  ...socials.map(social => `- ${social.label}: ${social.href}`),
];

const officeLines = (offices: LlmsOffice[]) => offices.map((office) => {
  const schedule = getCompactSchedule(office.opening_hours)
    .map(group => `${group.label} ${group.value}`)
    .join('; ');

  const details = [
    office.address,
    office.opening_hours ? `Horário: ${schedule}` : null,
    office.phone ? `Tel.: ${office.phone}` : null,
    office.mapUrl ? `Mapa: ${office.mapUrl}` : null,
  ].filter(Boolean);

  return `- ${office.name}: ${details.join('. ')}`;
});

const pageLines = [
  `- [Catálogo completo](${LLMS_SITE_URL}/products): todos os produtos, com filtros por categoria, tamanho, cor e preço`,
  `- [Sobre a Amoda](${LLMS_SITE_URL}/about): quem somos, como funciona a prova antes de pagar, entrega e pagamento`,
  `- [Como comprar](${LLMS_SITE_URL}/delivery): passos do pedido, prova antes de pagar e entrega`,
  `- [Showroom](${LLMS_SITE_URL}/pickup-points): morada, horário e mapa`,
  `- [Trocas e devoluções](${LLMS_SITE_URL}/return-policy): regras antes e depois da compra`,
  `- [Contactos](${LLMS_SITE_URL}/contacts): WhatsApp, telefone, e-mail e redes sociais`,
  `- [Blog](${LLMS_SITE_URL}/blog): guias de tamanhos, cuidados com a roupa e dicas de compra em Angola`,
  `- [Pesquisa](${LLMS_SITE_URL}/search?q=vestido): pesquisa por nome do produto`,
];

const categoryLines = (categories: LlmsCategory[]) => categories
  .map(category => `- [${category.name}](${LLMS_SITE_URL}/category/${category.slug})`);

const productLine = (product: LlmsProduct) => {
  const colors = product.colors.length ? `. Cores: ${product.colors.join(', ')}` : '';

  return `- [${product.title}](${LLMS_SITE_URL}/product/${product.slug}): ${formatKwanza(product.price)}${colors}`;
};

const articleLines = (articles: LlmsArticle[]) => articles
  .map(article => `- [${article.title}](${LLMS_SITE_URL}${article.path}): ${article.description}`);

const commonSections = ({ contacts, offices }: LlmsData) => [
  SUMMARY,
  section('Factos principais', KEY_FACTS),
  section('Como fazer um pedido', HOW_TO_ORDER),
  section('Contactos', contactLines(contacts)),
  section('Showroom', officeLines(offices)),
  section('Páginas principais', pageLines),
];

const optionalLines = (extra: string[]) => [
  ...extra,
  `- [Termos de uso](${LLMS_SITE_URL}/terms-of-use)`,
  `- [Política de privacidade](${LLMS_SITE_URL}/privacy-policy)`,
  `- [Sitemap](${LLMS_SITE_URL}/sitemap_index.xml): todas as páginas, categorias, produtos e artigos`,
];

const join = (parts: string[]) => parts.filter(Boolean).join('\n');

// Короткий файл: факты, контакты, категории, свежие товары с ценами, статьи блога
export const buildLlmsIndex = (data: LlmsData) => {
  const shownProducts = data.products.slice(0, LLMS_INDEX_PRODUCTS);
  const catalogNote = `- [Todos os produtos](${LLMS_SITE_URL}/products): ${data.totalProducts} produtos no catálogo; abaixo, os mais recentes`;

  return join([
    ...commonSections(data),
    section('Categorias', categoryLines(data.categories)),
    section('Produtos e preços', shownProducts.length ? [catalogNote, ...shownProducts.map(productLine)] : []),
    section('Artigos do blog', articleLines(data.articles)),
    section('Optional', optionalLines([
      `- [Texto completo para modelos de linguagem](${LLMS_SITE_URL}/llms-full.txt): catálogo inteiro com preços e as perguntas frequentes de todos os artigos`,
    ])),
  ]);
};

const faqBlocks = (articles: LlmsArticle[]) => articles
  .filter(article => article.faq.length)
  .map((article) => {
    const answers = article.faq.map(entry => `**${entry.q}**\n${entry.a}`).join('\n\n');

    return `### ${article.title}\n\nArtigo: ${LLMS_SITE_URL}${article.path}\n\n${answers}\n`;
  });

// Полный файл: весь каталог с ценами и вопросы-ответы из статей
export const buildLlmsFull = (data: LlmsData) => {
  const faq = faqBlocks(data.articles);

  return join([
    ...commonSections(data),
    section('Categorias', categoryLines(data.categories)),
    section('Catálogo completo', data.products.map(productLine)),
    section('Artigos do blog', articleLines(data.articles)),
    faq.length ? `## Perguntas frequentes\n\n${faq.join('\n')}` : '',
    section('Optional', optionalLines([
      `- [Versão resumida](${LLMS_SITE_URL}/llms.txt)`,
    ])),
  ]);
};
