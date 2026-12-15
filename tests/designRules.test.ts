import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';


const APP_DIR = join(import.meta.dirname, '..', 'app');

const isAdminFile = (filePath: string) => /(^|\/)(admin|Admin)(\/|\.vue$)/.test(filePath);

const collectFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name);

    if (entry.isDirectory()) {
      return collectFiles(entryPath);
    }

    return /\.(vue|ts)$/.test(entry.name) ? [entryPath] : [];
  });

const storefrontFiles = collectFiles(APP_DIR)
  .map(filePath => ({ path: relative(APP_DIR, filePath), source: readFileSync(filePath, 'utf8') }))
  .filter(file => !isAdminFile(file.path));

const findOffenders = (pattern: RegExp, allowedPaths: string[] = []) =>
  storefrontFiles
    .filter(file => !allowedPaths.includes(file.path) && pattern.test(file.source))
    .map(file => file.path);

const mainCss = readFileSync(join(APP_DIR, 'assets/css/main.css'), 'utf8');

describe('правила дизайна витрины', () => {
  it('находит файлы витрины и не захватывает админку', () => {
    expect(storefrontFiles.length).toBeGreaterThan(40);
    expect(storefrontFiles.some(file => file.path.startsWith('pages/admin/'))).toBe(false);
  });

  it('сетку товаров собирает только CatalogGrid', () => {
    // Герой главной и блок в статье блога раскладывают карточки по-своему
    const ownLayouts = ['components/HomeHero.vue', 'components/content/ProductGrid.vue'];
    const offenders = storefrontFiles
      .filter(file => file.source.includes('<ProductCard') && !file.source.includes('<CatalogGrid') && !ownLayouts.includes(file.path))
      .map(file => file.path);

    expect(offenders).toEqual([]);
  });

  it('выбранное в каталоге и фильтрах не красится акцентом', () => {
    const catalogControls = ['components/CatalogFilterBar.vue', 'components/CatalogFilterSheet.vue', 'components/CategoryPills.vue', 'components/ColorSwatch.vue'];
    const offenders = storefrontFiles
      .filter(file => catalogControls.includes(file.path) && /\b(bg|border|ring|text)-primary\b/.test(file.source))
      .map(file => file.path);

    expect(offenders).toEqual([]);
  });

  it('в корзине и оформлении нет акцентных подложек и рамок', () => {
    const orderFlowFiles = ['pages/cart.vue', 'pages/checkout.vue', 'components/Checkout/CouponLine.vue', 'components/Checkout/OptionGroup.vue'];
    const offenders = storefrontFiles
      .filter(file => orderFlowFiles.includes(file.path) && /\b(?:bg|border)-primary(?:\/\d+)?\b/.test(file.source))
      .map(file => file.path);

    expect(offenders).toEqual([]);
  });

  it('на витрине нет рамок-шапок, акцентных подложек и розового', () => {
    const offenders = storefrontFiles
      .filter(file => /\brounded-3xl\b|\b(?:bg|border)-primary\/\d+\b|\b(?:bg|border|text)-pink-\d+\b/.test(file.source))
      .map(file => file.path);

    expect(offenders).toEqual([]);
  });

  it('заголовки не набираются font-black, для них есть утилиты heading-*', () => {
    expect(findOffenders(/\bfont-black\b/)).toEqual([]);
  });

  it('пилюль нет: rounded-full только у круглого по смыслу', () => {
    // Круг - элемент без горизонтальных полей шире счётчика (px-1, px-1.5)
    const pills = storefrontFiles.flatMap(file =>
      (file.source.match(/class="[^"]*\brounded-full\b[^"]*"/g) ?? [])
        .filter(classAttribute => /\bpx-(?:[2-9]|\d{2})(?:\.5)?\b/.test(classAttribute))
        .map(() => file.path),
    );

    expect(pills).toEqual([]);
  });

  it('цена и суммы не берут акцентный цвет', () => {
    expect(findOffenders(/font-(?:black|extrabold) text-primary(?![-/\w])/)).toEqual([]);
    expect(findOffenders(/class="[^"]*\bprice\b[^"]*\btext-primary\b/)).toEqual([]);
  });

  it('каждая использованная утилита heading-* объявлена в main.css', () => {
    const usedUtilities = new Set(
      storefrontFiles.flatMap(file => file.source.match(/\bheading-[a-z]+\b/g) ?? []),
    );

    expect(usedUtilities.size).toBeGreaterThan(0);

    for (const utility of usedUtilities) {
      expect(mainCss, utility).toContain(`@utility ${utility} `);
    }
  });

  it('теги заголовков берут стиль из шкалы, а не подбирают его руками', () => {
    const unstyledHeadings = storefrontFiles.flatMap(file =>
      (file.source.match(/<h[1-6]\b[^>]*>/g) ?? [])
        .filter(tag => !/\bheading-[a-z]+\b|\bfont-display\b/.test(tag))
        .map(() => file.path),
    );

    // SEO-абзац главной - мелкая метка, а не заголовок шкалы
    expect(unstyledHeadings).toEqual(['pages/index.vue']);
  });

  it('акцентной бывает только сплошная кнопка главного действия', () => {
    const tintedPrimaryButtons = storefrontFiles.flatMap(file =>
      (file.source.match(/<UButton\b[^>]*>/g) ?? [])
        // Ссылка в тексте - акцент, а не кнопка
        .filter(tag => /\bcolor="primary"/.test(tag) && /\bvariant="(?!solid"|link")/.test(tag))
        .map(() => file.path),
    );

    expect(tintedPrimaryButtons).toEqual([]);
  });

  it('серые берутся из нейтральной палитры без синего подтона', () => {
    expect(findOffenders(/\b[a-z-]+-(?:gray|slate|zinc)-\d{2,3}\b/)).toEqual([]);
  });

  it('нижние панели страниц не ложатся под таб-бар', () => {
    // На товаре и в оформлении таб-бара нет, сам таб-бар прижат к низу по определению
    const pagesWithoutTabBar = ['components/Product/MobileBar.vue', 'pages/checkout.vue', 'components/App/TabBar.vue'];

    expect(findOffenders(/class="[^"]*\bfixed\b[^"]*\b(?:bottom-0|inset-0)\b/, pagesWithoutTabBar)).toEqual([]);
  });

  it('пустые экраны собирает только EmptyState', () => {
    expect(findOffenders(/<UEmpty\b/)).toEqual([]);
  });

  it('корзина называется только "escolha"', () => {
    // Юридический текст и сообщение для менеджера в WhatsApp остаются как есть
    const allowedPaths = ['pages/terms-of-use.vue', 'composables/useWhatsappLink.ts'];

    expect(findOffenders(/carrinho|selecionad|seleção/i, allowedPaths)).toEqual([]);
  });
});
