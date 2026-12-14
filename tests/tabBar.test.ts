import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { activeTabKey, hasTabBar } from '~/utils/tabBar';


const PAGES_DIR = join(import.meta.dirname, '..', 'app', 'pages');

const collectPageNames = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name);

    if (entry.isDirectory()) {
      return entry.name === 'admin' ? [] : collectPageNames(entryPath);
    }

    const nameMatch = readFileSync(entryPath, 'utf8').match(/definePageMeta\(\{\s*name: '([^']+)'/);

    return nameMatch?.[1] ? [nameMatch[1]] : [];
  });

describe('таб-бар', () => {
  it('скрыт там, где внизу своя главная кнопка или форма', () => {
    expect(['product-slug', 'checkout', 'auth', 'entrar'].filter(hasTabBar)).toEqual([]);
  });

  it('показан на экранах обзора, в корзине и в кабинете', () => {
    const browseRoutes = ['index', 'category-slug', 'products', 'search', 'favorites', 'cart', 'blog', 'conta', 'order-number'];

    expect(browseRoutes.filter(routeName => !hasTabBar(routeName))).toEqual([]);
  });

  it('не показан, пока маршрут не определён', () => {
    expect(hasTabBar(undefined)).toBe(false);
    expect(hasTabBar(null)).toBe(false);
  });

  it('подсвечивает вкладку по маршруту', () => {
    expect(activeTabKey('index')).toBe('home');
    expect(activeTabKey('category-slug')).toBe('catalog');
    expect(activeTabKey('products')).toBe('catalog');
    expect(activeTabKey('favorites')).toBe('favorites');
    expect(activeTabKey('cart')).toBe('cart');
    expect(activeTabKey('conta-pedidos-number')).toBe('account');
    expect(activeTabKey('blog')).toBeNull();
    expect(activeTabKey(undefined)).toBeNull();
  });

  it('правила ссылаются на существующие страницы', () => {
    const pageNames = collectPageNames(PAGES_DIR);
    const referencedRoutes = ['product-slug', 'checkout', 'auth', 'entrar', 'index', 'category-slug', 'products', 'favorites', 'cart', 'conta'];

    expect(existsSync(PAGES_DIR)).toBe(true);
    expect(referencedRoutes.filter(routeName => !pageNames.includes(routeName))).toEqual([]);
  });
});
