-- Сниппеты категорий под запросы из Search Console: слово, которым ищут, стоит первым, за ним город и довод кликнуть.
-- {preco} в описании код заменяет минимальной ценой категории, поэтому применять после выкладки кода.
-- У белья убрано обещание примерки: по политике возврата оно не примеряется и не возвращается.
-- Пока mulheres и roupas-femininas не склеены, они разведены по запросам: "moda feminina" и "roupas femininas".

update categories set
  seo_title = 'Moda feminina em Luanda - Vestidos, blusas e lingerie | Amoda',
  seo_description = 'Moda feminina em Luanda: vestidos, blusas, conjuntos, macacões e lingerie. Entrega ao domicílio e envio para as províncias. Experimenta antes de pagar.'
where slug = 'mulheres';

update categories set
  seo_title = 'Roupas femininas online em Angola - Entrega em Luanda | Amoda',
  seo_description = 'Roupa feminina online desde {preco}: vestidos, blusas, conjuntos e macacões. Entrega em Luanda e envio para as províncias. Provas primeiro, pagas depois.'
where slug = 'roupas-femininas';

update categories set
  seo_title = 'Vestidos femininos em Luanda - Prova antes de pagar | Amoda',
  seo_description = 'Vestidos femininos desde {preco}: longos, curtos e midi, para festas e para o dia a dia. Recebes em casa em Luanda ou no showroom e pagas só o que gostares.'
where slug = 'vestidos';

update categories set
  seo_title = 'Vestidos longos em Luanda - De festa e elegantes | Amoda',
  seo_description = 'Vestidos longos elegantes para festas e eventos em Luanda. Experimentas em casa ou no showroom e pagas só o que gostares.'
where slug = 'vestidos-longos';

update categories set
  seo_title = 'Vestidos curtos em Luanda - Para o dia a dia e saídas | Amoda',
  seo_description = 'Vestidos curtos modernos para o dia a dia e saídas em Luanda. Experimentas em casa ou no showroom e pagas só o que gostares.'
where slug = 'vestidos-curtos';

update categories set
  seo_title = 'Blusas femininas em Luanda - Prova antes de pagar | Amoda',
  seo_description = 'Blusas femininas para o dia a dia e ocasiões especiais em Luanda. Recebes em casa ou no showroom, provas e pagas só o que gostares.'
where slug = 'blusas';

update categories set
  seo_title = 'Conjuntos femininos em Luanda - Prova antes de pagar | Amoda',
  seo_description = 'Conjuntos femininos em Luanda, com peças que já combinam entre si. Recebes em casa ou no showroom, provas e pagas só o que gostares.'
where slug = 'conjunto-feminino';

update categories set
  seo_title = 'Macacões femininos em Luanda - Prova antes de pagar | Amoda',
  seo_description = 'Macacões femininos em Luanda. O corte tem de servir no corpo todo, por isso provas primeiro, em casa ou no showroom, e pagas só se gostares.'
where slug = 'macacoes';

update categories set
  seo_title = 'Lingerie feminina em Luanda - Conjuntos e calcinhas | Amoda',
  h1_override = 'Lingerie e Roupa Íntima Feminina',
  seo_description = 'Lingerie e roupa interior feminina em Luanda: conjuntos de lingerie, calcinhas, packs de cuecas e pijamas. Recebes em casa ou no showroom e pagas na entrega.'
where slug = 'roupa-intima';

update categories set
  seo_title = 'Calcinhas e cuecas femininas em Luanda | Amoda',
  h1_override = 'Calcinhas e Cuecas Femininas',
  seo_description = 'Calcinhas e cuecas femininas em Luanda: algodão, sem costura, fio dental e renda, avulsas e em pack. Recebes em casa ou no showroom e pagas na entrega.'
where slug = 'calcinhas';
