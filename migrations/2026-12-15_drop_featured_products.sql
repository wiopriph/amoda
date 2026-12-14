-- "Destaque" убран: hero главной больше не собирается из отмеченных товаров.
-- Применять после выкладки кода без поля featured: старая админка пишет его при сохранении товара.

drop index if exists products_featured_idx;

alter table products
  drop column if exists featured;
