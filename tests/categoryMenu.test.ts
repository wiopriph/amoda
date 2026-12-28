/* eslint-disable camelcase */
import { describe, expect, it } from 'vitest';
import { buildCategoryMenu, type MenuCategory } from '~/utils/categoryMenu';


const makeCategory = (id: number, slug: string, parentId: number | null): MenuCategory => ({
  id,
  slug,
  name: slug,
  image: null,
  parent_id: parentId,
});

const slugTree = (nodes: ReturnType<typeof buildCategoryMenu>): unknown[] =>
  nodes.map(node => (node.children.length ? [node.slug, slugTree(node.children)] : node.slug));

describe('buildCategoryMenu', () => {
  it('прячет единственный корень и показывает его разделы первым уровнем', () => {
    const menu = buildCategoryMenu([
      makeCategory(2, 'vestidos', 25),
      makeCategory(4, 'vestidos-longos', 2),
      makeCategory(24, 'macacoes', 25),
      makeCategory(22, 'roupa-intima', 25),
      makeCategory(23, 'calcinhas', 22),
      makeCategory(25, 'mulheres', null),
    ]);

    expect(slugTree(menu)).toEqual([
      ['vestidos', ['vestidos-longos']],
      'macacoes',
      ['roupa-intima', ['calcinhas']],
    ]);
  });

  it('первый уровень меню - сами разделы, а не их подразделы', () => {
    const menu = buildCategoryMenu([
      makeCategory(25, 'mulheres', null),
      makeCategory(2, 'vestidos', 25),
      makeCategory(4, 'vestidos-longos', 2),
      makeCategory(5, 'vestidos-curtos', 2),
      makeCategory(22, 'roupa-intima', 25),
      makeCategory(23, 'calcinhas', 22),
    ]);

    expect(menu.map(category => category.slug)).toEqual(['vestidos', 'roupa-intima']);
  });

  it('оставляет корни как есть, если их несколько', () => {
    const menu = buildCategoryMenu([
      makeCategory(1, 'mulheres', null),
      makeCategory(2, 'homens', null),
      makeCategory(3, 'vestidos', 1),
    ]);

    expect(slugTree(menu)).toEqual([['mulheres', ['vestidos']], 'homens']);
  });

  it('не теряет раздел, у которого выключен родитель', () => {
    const menu = buildCategoryMenu([
      makeCategory(1, 'mulheres', null),
      makeCategory(2, 'vestidos', 1),
      makeCategory(7, 'blusas', 99),
    ]);

    expect(slugTree(menu)).toEqual([['mulheres', ['vestidos']], 'blusas']);
  });

  it('единственный корень без разделов остаётся в меню', () => {
    expect(slugTree(buildCategoryMenu([makeCategory(1, 'mulheres', null)]))).toEqual(['mulheres']);
  });

  it('пустой список даёт пустое меню', () => {
    expect(buildCategoryMenu([])).toEqual([]);
  });
});
