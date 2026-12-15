import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BLOG_OG_IMAGE, getBlogArticleOgImage } from '~/constants/blog';
import { PAGE_OG_IMAGES } from '~/utils/ogImageMeta';


const publicPath = (url: string) => resolve('public', url.replace(/^\//, ''));

describe('карточки для шаринга блога и главной', () => {
  it('у каждой статьи есть своя карточка (иначе: node scripts/og-cards.mjs <slug>)', () => {
    const slugs = readdirSync(resolve('content/blog'))
      .filter(name => name.endsWith('.md'))
      .map(name => name.replace(/\.md$/, ''));
    const slugsWithoutCard = slugs.filter(slug => !existsSync(publicPath(getBlogArticleOgImage(slug))));

    expect(slugsWithoutCard).toEqual([]);
  });

  it('карточки раздела блога и главной лежат в public', () => {
    expect(existsSync(publicPath(BLOG_OG_IMAGE))).toBe(true);
    expect(existsSync(publicPath('/og-home.jpg'))).toBe(true);
  });

  it('у страниц сайта есть свои карточки (иначе: node scripts/og-cards.mjs <имя>)', () => {
    const pagesWithoutCard = Object.entries(PAGE_OG_IMAGES)
      .filter(([, url]) => !existsSync(publicPath(url)))
      .map(([name]) => name);

    expect(pagesWithoutCard).toEqual([]);
  });
});
