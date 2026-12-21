// Обложки статей блога: тип и короткий текст для каждой. Типы и цвета описаны в blog-cover-templates.mjs.
//   foto     - одно фото во весь кадр
//   triptico - три фото встык
//   dupla    - два фото со сдвигом на светлом поле (note - подпись)
//   moldura  - фото на цветном поле (text - одно слово курсивом, kicker - подпись)
//   numero   - крупная цифра слева и фото справа (text, kicker, note)
//   palavra  - только крупный текст (text, kicker, note)
// Цвета (color): paper, sand, clay, taupe, sage, stone, ink. Для moldura светлее clay не брать: слово белое. Свои фото: photos: ['01-nome.webp', 'https://...'].
// Статья без записи получает foto, triptico или dupla автоматически.
// Соседние в списке блога статьи лучше делать разных типов.
export const BLOG_COVERS = {
  'calcinha-sem-costura-vale-a-pena': { style: 'dupla', note: 'Sem costura' },
  'cintas-modeladoras-funcionam': { style: 'moldura', text: 'funciona?', color: 'stone' },
  'como-cuidar-de-lingerie': { style: 'moldura', text: 'cuidar', kicker: 'Lingerie', color: 'sage', photos: ['https://yrdnlswgptdachbcoyri.supabase.co/storage/v1/object/public/products/products/229/b81a4f68-d3cb-4d2b-946a-4a85420b1246.webp'] },
  'como-devolver-roupa-comprada-online-angola': { style: 'palavra', text: 'Devolver', kicker: 'Compras online', note: 'passo a passo', color: 'sand' },
  'como-escolher-calcinha': { style: 'dupla', note: 'Algodão · renda', photos: ['cover-01-algodao-com-renda.webp', 'cover-02-cintura-alta.webp'] },
  'como-escolher-sutia-sem-aro': { style: 'moldura', text: 'sem aro', kicker: 'Sutiã', color: 'clay' },
  'como-escolher-tamanho-vestido-online': { style: 'triptico' },
  'como-funciona-experimenta-antes-de-pagar': { style: 'palavra', text: 'Experimenta primeiro', kicker: 'Como funciona', note: 'paga depois', color: 'ink' },
  'como-guardar-roupa-na-humidade-luanda': { style: 'moldura', text: 'humidade', kicker: 'Cuidados', color: 'taupe' },
  'como-lavar-vestido-de-cetim': { style: 'moldura', text: 'cetim', kicker: 'Cuidados', color: 'clay' },
  'comprar-roupa-online-angola-e-seguro': { style: 'moldura', text: 'seguro?', color: 'stone' },
  'comprar-roupa-online-em-angola': { style: 'triptico', photos: ['01-conjunto-branco.webp', 'https://yrdnlswgptdachbcoyri.supabase.co/storage/v1/object/public/products/products/240/df1c8bbc-b78c-42dc-8ba2-b322f404cb68.webp', '02-conjunto-casual.webp'] },
  'entrega-de-roupa-em-luanda': { style: 'palavra', text: 'Entrega', kicker: 'Luanda', note: 'bairros, taxas e horários', color: 'paper' },
  'guarda-roupa-basico-100-mil-kz': { style: 'palavra', text: '100 000 kz', kicker: 'Orçamento', note: 'guarda-roupa básico', color: 'sand' },
  'historias-reais-clientes-amoda': { style: 'palavra', text: 'Histórias reais', kicker: 'Clientes', color: 'ink' },
  'look-carnaval-e-praia-luanda': { style: 'triptico' },
  'look-festa-fim-de-ano': { style: 'foto' },
  'o-que-vestir-casamento-luanda-convidada': { style: 'foto' },
  'o-que-vestir-entrevista-de-emprego-luanda': { style: 'foto' },
  'o-que-vestir-jantar-romantico-luanda': { style: 'dupla', note: 'Jantar a dois' },
  'onde-comprar-lingerie-em-luanda': { style: 'dupla', note: 'Lingerie' },
  'onde-comprar-macacao-feminino-em-luanda': { style: 'palavra', text: 'Macacão', kicker: 'Onde comprar', note: 'em Luanda', color: 'clay' },
  'onde-comprar-vestido-de-festa-em-luanda': { style: 'triptico' },
  'onde-comprar-vestidos-em-luanda': { style: 'triptico' },
  'quanto-custa-lingerie-em-luanda': { style: 'palavra', text: 'Quanto custa?', kicker: 'Lingerie', note: 'preços em Luanda', color: 'paper' },
  'quanto-custa-um-vestido-em-luanda-2026': { style: 'numero', text: '2026', kicker: 'Preços', note: 'vestidos em Luanda' },
  'roupa-feminina-nas-provincias': { style: 'palavra', text: 'Províncias', kicker: 'Entrega', note: 'comprar sem ir a Luanda', color: 'stone' },
  'roupa-para-o-cacimbo': { style: 'palavra', text: 'Cacimbo', kicker: 'Tempo fresco', note: 'o que vestir', color: 'stone' },
  'tabela-de-tamanhos-roupa-feminina': { style: 'palavra', text: 'S M L XL', kicker: 'Tabela de tamanhos', note: 'em centímetros', color: 'ink' },
  'tirar-manchas-de-suor-e-desodorizante': { style: 'palavra', text: 'Sem manchas', kicker: 'Cuidados', note: 'suor e desodorizante', color: 'paper' },
  'vale-a-pena-comprar-na-shein-angola': { style: 'palavra', text: 'Vale a pena?', kicker: 'Shein · China', note: 'comprar para Angola', color: 'ink' },
  'vestido-longo-para-baixinhas': { style: 'foto' },
  'vestido-para-batizado': { style: 'numero', text: '5', kicker: 'Ideias', note: 'para batizado' },
  'vestido-para-formatura': { style: 'foto' },
  'vestidos-para-quem-tem-mais-curvas': { style: 'dupla', note: 'Cortes que valorizam' },
};
