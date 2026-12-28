-- Уровень "Roupas" (roupas-femininas) убран из дерева, его запросы забирает корневая страница mulheres.
-- Применять после того, как разделы перевешены на "Moda Feminina" в админке.

update categories set
  seo_title = 'Roupas femininas em Luanda - Moda feminina online | Amoda',
  h1_override = 'Roupas e Moda Feminina em Luanda',
  seo_description = 'Roupas femininas online em Angola desde {preco}: vestidos, blusas, conjuntos, macacões e lingerie. Entrega em Luanda e envio para as províncias.'
where slug = 'mulheres';
