import { describe, expect, it } from 'vitest';
import { buildLlmsFull, buildLlmsIndex, LLMS_INDEX_PRODUCTS, type LlmsData } from '../shared/utils/llmsText';


const product = (index: number) => ({ title: `Vestido ${index}`, slug: `vestido-${index}`, price: 30000 + index, colors: ['Preto'] });

const makeData = (overrides: Partial<LlmsData> = {}): LlmsData => ({
  contacts: {
    phone: '244900000000',
    email: 'loja@example.com',
    address: 'Luanda',
    mapLink: 'https://maps.example.com',
    socials: [{ label: 'TikTok', href: 'https://tiktok.example.com' }],
  },
  categories: [{ name: 'Vestidos', slug: 'vestidos' }],
  products: [product(1), product(2)],
  totalProducts: 2,
  articles: [{
    path: '/blog/guia',
    title: 'Guia',
    description: 'Resumo do guia.',
    faq: [{ q: 'Posso experimentar?', a: 'Sim.' }],
  }],
  offices: [{
    name: 'Showroom',
    address: 'Rua 1',
    'opening_hours': { mon: [['09:00', '18:00']], tue: [['09:00', '18:00']] },
    mapUrl: 'https://maps.example.com/showroom',
  }],
  ...overrides,
});

describe('buildLlmsIndex', () => {
  it('начинается с названия и краткого описания, как требует формат llms.txt', () => {
    const lines = buildLlmsIndex(makeData()).split('\n');

    expect(lines[0]).toBe('# Amoda');
    expect(lines[2]?.startsWith('> ')).toBe(true);
  });

  it('даёт контакты, расписание шоурума, цены и ссылку на полный файл', () => {
    const text = buildLlmsIndex(makeData());

    expect(text).toContain('- Telefone: +244 900 000 000');
    expect(text).toContain('- WhatsApp: https://wa.me/244900000000');
    expect(text).toContain('Horário: Seg–Ter 09:00–18:00; Qua–Dom Fechado');
    expect(text).toMatch(/\[Vestido 1\]\(https:\/\/amoda\.ao\/product\/vestido-1\): 30[\s. ]?001 Kz\. Cores: Preto/);
    expect(text).toContain('https://amoda.ao/llms-full.txt');
  });

  it('показывает только свежие товары, но называет размер всего каталога', () => {
    const products = Array.from({ length: LLMS_INDEX_PRODUCTS + 5 }, (_, index) => product(index));
    const text = buildLlmsIndex(makeData({ products, totalProducts: 120 }));

    expect(text).toContain('120 produtos no catálogo');
    expect(text).toContain(`vestido-${LLMS_INDEX_PRODUCTS - 1})`);
    expect(text).not.toContain(`vestido-${LLMS_INDEX_PRODUCTS})`);
  });

  it('пустые секции не оставляют заголовков', () => {
    const text = buildLlmsIndex(makeData({ categories: [], products: [], totalProducts: 0, articles: [], offices: [] }));

    expect(text).not.toContain('## Categorias');
    expect(text).not.toContain('## Produtos e preços');
    expect(text).not.toContain('## Artigos do blog');
    expect(text).not.toContain('## Showroom');
    expect(text).toContain('## Contactos');
  });

  it('говорит, что бельё не примеряют и не возвращают', () => {
    expect(buildLlmsIndex(makeData())).toContain('roupa interior não se experimenta nem se devolve');
  });
});

describe('buildLlmsFull', () => {
  it('отдаёт весь каталог и вопросы-ответы из статей', () => {
    const products = Array.from({ length: LLMS_INDEX_PRODUCTS + 5 }, (_, index) => product(index));
    const text = buildLlmsFull(makeData({ products, totalProducts: products.length }));

    expect(text).toContain(`vestido-${LLMS_INDEX_PRODUCTS + 4})`);
    expect(text).toContain('### Guia');
    expect(text).toContain('**Posso experimentar?**\nSim.');
    expect(text).toContain('https://amoda.ao/llms.txt');
  });

  it('статьи без вопросов не попадают в раздел вопросов', () => {
    const text = buildLlmsFull(makeData({ articles: [{ path: '/blog/guia', title: 'Guia', description: 'Resumo.', faq: [] }] }));

    expect(text).not.toContain('## Perguntas frequentes');
    expect(text).toContain('[Guia](https://amoda.ao/blog/guia)');
  });
});
