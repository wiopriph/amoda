// Карточки для шаринга (og:image, 1200x630) главной и блога и обложки статей (cover.webp, 1200x900).
// Главную и раздел блога рисует тот же код, что и админка (app/utils/ogCardCanvas.ts). Обложки статей -
// шаблоны из blog-cover-templates.mjs по записям в blog-covers.config.mjs; og статьи собирается из её обложки. Скрипт открывает запущенный dev-сервер
// в headless Chrome, поэтому нужны `npm run dev` и установленный Chrome.
//
// Использование:
//   node scripts/og-cards.mjs                 - главная, раздел блога, страницы сайта и все статьи
//   node scripts/og-cards.mjs home blog       - только главная и раздел блога
//   node scripts/og-cards.mjs delivery        - страница сайта (список в STATIC_CARDS)
//   node scripts/og-cards.mjs <slug> <slug>   - только эти статьи
//   node scripts/og-cards.mjs logo 404 500    - квадратный логотип и картинки страницы ошибки (в общий запуск не входят)
// На статью выходит два файла: og.jpg и cover.webp. Подробности в CLAUDE.md.
// Свой Chrome: CHROME_PATH=/path/to/chrome, свой адрес dev-сервера: OG_ORIGIN=http://localhost:3000
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { BLOG_COVERS } from './blog-covers.config.mjs';
import {
  COVER_CSS,
  COVER_PHOTO_COUNT,
  COVER_SIZE,
  ERROR_SCALE,
  ERROR_SIZE,
  FIT_COVER_TEXT,
  LOGO_SCALE,
  LOGO_SIZE,
  SHARE_SIZE,
  buildCoverHtml,
  buildErrorHtml,
  buildLogoHtml,
  buildShareHtml,
} from './blog-cover-templates.mjs';

const ORIGIN = process.env.OG_ORIGIN || 'http://localhost:3000';
const CHROME_PATH = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DEBUG_PORT = 9377;
const BLOG_DIR = resolve('content/blog');
const ASSETS_DIR = resolve('public/blog-assets');
const BLOG_FOOTER = 'amoda.ao/blog';
const CATEGORY_PHOTOS_LIMIT = 24;
// Выше этого отношения сторон - скриншот телефона, а не фото вещи
const MAX_PORTRAIT_RATIO = 2;
const AUTO_COVER_STYLES = ['foto', 'triptico', 'dupla'];

const pageOutput = name => resolve('public/og', `${name}.jpg`);

const STATIC_CARDS = {
  home: {
    output: resolve('public/og-home.jpg'),
    title: 'Moda feminina em Luanda',
    kicker: 'Loja online',
    photoCategory: 'vestidos-longos',
    photoIndex: 0,
  },
  blog: {
    output: join(ASSETS_DIR, 'og-blog.jpg'),
    title: 'Guias de moda e de compras em Luanda',
    kicker: 'Blog',
    footer: BLOG_FOOTER,
    photoCategory: 'vestidos-longos',
    photoIndex: 1,
  },
  // Страницы сайта: заголовок тот же, что стоит на самой странице. Карточки текстовые, без фото
  'products': { output: pageOutput('products'), title: 'Todos os produtos', kicker: 'Colecção' },
  'about': { output: pageOutput('about'), title: 'Sobre a Amoda', kicker: 'Loja online' },
  'delivery': { output: pageOutput('delivery'), title: 'Escolhe online. Experimenta antes de pagar.', kicker: 'Como funciona' },
  'return-policy': { output: pageOutput('return-policy'), title: 'Trocas e devoluções', kicker: 'Amoda' },
  'contacts': { output: pageOutput('contacts'), title: 'Como podemos ajudar?', kicker: 'Contactos' },
  'pickup-points': { output: pageOutput('pickup-points'), title: 'Showroom', kicker: 'Luanda' },
  'terms-of-use': { output: pageOutput('terms-of-use'), title: 'Termos de Uso', kicker: 'Amoda' },
  'privacy-policy': { output: pageOutput('privacy-policy'), title: 'Política de Privacidade', kicker: 'Amoda' },
};

// Картинки сайта, нарисованные разметкой в стиле обложек; в запуск без аргументов не входят
const SITE_IMAGES = {
  logo: { output: resolve('public/logo.webp'), html: buildLogoHtml(), size: LOGO_SIZE, scale: LOGO_SCALE },
  404: { output: resolve('public/404-look.webp'), html: buildErrorHtml(404), size: ERROR_SIZE, scale: ERROR_SCALE },
  500: { output: resolve('public/500-look.webp'), html: buildErrorHtml(500), size: ERROR_SIZE, scale: ERROR_SCALE },
};

const sleep = milliseconds => new Promise(resolveSleep => setTimeout(resolveSleep, milliseconds));

const readFrontmatter = (slug) => {
  const text = readFileSync(join(BLOG_DIR, `${slug}.md`), 'utf8');
  const frontmatter = text.split(/^---$/m)[1] || '';
  const title = frontmatter.match(/^title:\s*"?(.*?)"?\s*$/m)?.[1] || slug;
  const categories = [...frontmatter.matchAll(/^\s+-\s+\/category\/([\w-]+)\s*$/gm)].map(match => match[1]);

  return { title, categories };
};

const usedPhotos = new Set();

// Стабильный выбор по slug; уже занятые в этом запуске фото пропускаются, чтобы картинки не повторялись
const pickBySlug = (photos, slug, count) => {
  const hash = [...slug].reduce((sum, character) => (sum * 31 + character.charCodeAt(0)) % 100003, 7);
  const ordered = photos.map((_, index) => photos[(hash + index) % photos.length]);
  const picked = [...ordered.filter(photo => !usedPhotos.has(photo)), ...ordered.filter(photo => usedPhotos.has(photo))].slice(0, count);

  for (const photo of picked) {
    usedPhotos.add(photo);
  }

  return picked;
};

// Свои фото статьи: og-photo.* (ручной выбор) первым, затем портретные по порядку имён
const findOwnPhotos = async (slug) => {
  const directory = join(ASSETS_DIR, slug);

  if (!existsSync(directory)) {
    return [];
  }

  const names = readdirSync(directory).filter(name => /\.(webp|jpe?g|png)$/.test(name) && !/^(cover|og)\./.test(name)).sort();
  const photos = [];

  for (const name of names) {
    const { width, height } = await sharp(join(directory, name)).metadata();
    const isManual = name.startsWith('og-photo.');

    if (isManual) {
      photos.unshift(`/blog-assets/${slug}/${name}`);
    } else if (height > width && height / width < MAX_PORTRAIT_RATIO) {
      photos.push(`/blog-assets/${slug}/${name}`);
    }
  }

  return photos;
};

const fetchCategoryPhotos = async (categorySlug) => {
  const response = await fetch(`${ORIGIN}/api/blog/category-preview?slug=${categorySlug}&limit=${CATEGORY_PHOTOS_LIMIT}`);

  if (!response.ok) {
    return [];
  }

  return ((await response.json()).items || []).map(item => item.image).filter(Boolean);
};

// Нужное число фото: сначала свои, остальное добирается из категорий статьи в каталоге
const findArticlePhotos = async (slug, categories, count) => {
  const ownPhotos = (await findOwnPhotos(slug)).slice(0, count);

  if (ownPhotos.length >= count) {
    return ownPhotos;
  }

  const categoryPhotos = [...new Set((await Promise.all(categories.map(fetchCategoryPhotos))).flat())];

  return [...ownPhotos, ...pickBySlug(categoryPhotos, slug, count - ownPhotos.length)];
};

const resolveCoverPhoto = (slug, photo) => (/^https?:|^\//.test(photo) ? photo : `/blog-assets/${slug}/${photo}`);

// Обложка по записи из blog-covers.config.mjs; без записи или без нужных фото тип подбирается сам
const buildCover = async (slug, categories) => {
  const config = BLOG_COVERS[slug] || {};
  const manualPhotos = (config.photos || []).map(photo => resolveCoverPhoto(slug, photo));
  const wantedStyle = config.style || AUTO_COVER_STYLES[slug.length % AUTO_COVER_STYLES.length];
  const wantedCount = COVER_PHOTO_COUNT[wantedStyle];
  const photos = manualPhotos.length >= wantedCount ?
    manualPhotos :
    [...manualPhotos, ...await findArticlePhotos(slug, categories, wantedCount - manualPhotos.length)];

  if (photos.length >= wantedCount) {
    return { ...config, style: wantedStyle, photos };
  }

  // Фото не хватило: одно фото во весь кадр, а совсем без фото - слово из первой категории
  return photos.length ?
    { style: 'foto', photos } :
    { style: 'palavra', text: (categories[0] || 'Guia').replaceAll('-', ' '), kicker: 'Blog', photos: [] };
};

const buildJobs = async (targets) => {
  const allSlugs = readdirSync(BLOG_DIR).filter(name => name.endsWith('.md')).map(name => name.replace(/\.md$/, '')).sort();
  const names = targets.length ? targets : [...Object.keys(STATIC_CARDS), ...allSlugs];
  const jobs = [];

  for (const name of names) {
    const staticCard = STATIC_CARDS[name];

    if (staticCard) {
      // У статичных карточек фото задано номером в выдаче категории, чтобы они не совпадали между собой
      const { output, photoCategory, photoIndex, ...card } = staticCard;
      const photoUrl = photoCategory ? (await fetchCategoryPhotos(photoCategory))[photoIndex] || null : null;

      jobs.push({ name, output, card: { ...card, photoUrl } });
      continue;
    }

    const siteImage = SITE_IMAGES[name];

    if (siteImage) {
      const { output, ...markup } = siteImage;

      jobs.push({ name, output, markup: { ...markup, format: 'webp' } });
      continue;
    }

    if (!allSlugs.includes(name)) {
      throw new Error(`Нет статьи content/blog/${name}.md`);
    }

    const { title, categories } = readFrontmatter(name);
    const cover = await buildCover(name, categories);
    // Картинка для шаринга собирается из той же обложки, отдельного фото ей не нужно
    jobs.push({
      name: `${name} (cover: ${cover.style})`,
      output: join(ASSETS_DIR, name, 'cover.webp'),
      cover,
      markup: { html: buildCoverHtml(cover), format: 'webp', size: COVER_SIZE },
    });
    jobs.push({
      name: `${name} (og)`,
      output: join(ASSETS_DIR, name, 'og.jpg'),
      cover,
      markup: { html: buildShareHtml(cover, title), format: 'jpeg', size: SHARE_SIZE },
    });
  }

  return jobs;
};

const connectToChrome = async (profileDirectory) => {
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${profileDirectory}`,
    '--no-first-run',
    'about:blank',
  ], { stdio: 'ignore' });

  let debuggerUrl = null;

  for (let attempt = 0; attempt < 50 && !debuggerUrl; attempt += 1) {
    try {
      debuggerUrl = (await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/version`)).json()).webSocketDebuggerUrl;
    } catch {
      await sleep(200);
    }
  }

  if (!debuggerUrl) {
    chrome.kill();
    throw new Error(`Chrome не запустился: ${CHROME_PATH}`);
  }

  const socket = new WebSocket(debuggerUrl);

  await new Promise(resolveOpen => socket.addEventListener('open', resolveOpen, { once: true }));

  let nextId = 1;
  const pending = new Map();

  socket.addEventListener('message', (message) => {
    const payload = JSON.parse(message.data);
    const waiter = pending.get(payload.id);

    if (!waiter) {
      return;
    }

    pending.delete(payload.id);

    if (payload.error) {
      waiter.reject(new Error(payload.error.message));
    } else {
      waiter.resolve(payload.result);
    }
  });

  const send = (method, params = {}, sessionId) => new Promise((resolveSend, rejectSend) => {
    const id = nextId;

    nextId += 1;
    pending.set(id, { resolve: resolveSend, reject: rejectSend });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });

  return { chrome, send };
};

const renderInPage = async (page, card) => {
  const expression = `(async () => {
    const { renderOgCard } = await import('/_nuxt/utils/ogCardCanvas.ts');
    const blob = await renderOgCard(${JSON.stringify(card)});
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';

    for (const byte of bytes) {
      binary += String.fromCharCode(byte);
    }

    return btoa(binary);
  })()`;
  const result = await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });

  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || 'Ошибка отрисовки');
  }

  return Buffer.from(result.result.value, 'base64');
};

// Обложка, картинка для шаринга и логотип рисуются разметкой поверх открытой страницы сайта и снимаются скриншотом
const renderMarkupInPage = async (page, { html, format, size, scale = 1 }) => {
  const setup = `(async () => {
    document.querySelector('.bs, .bc, .bl, .be')?.remove();
    document.getElementById('bc-style')?.remove();
    document.head.insertAdjacentHTML('beforeend', ${JSON.stringify(`<style id="bc-style">${COVER_CSS}</style>`)});
    document.documentElement.insertAdjacentHTML('beforeend', ${JSON.stringify(html)});
    await Promise.all([...document.querySelectorAll('.bs img, .bc img, .bl img')].map(image => image.decode()));
    await Promise.all([document.fonts.load("300 200px Fraunces"), document.fonts.load("italic 300 200px Fraunces"), document.fonts.load("400 40px Fraunces"), document.fonts.load("500 34px 'Hanken Grotesk'")]);
    ${FIT_COVER_TEXT};
  })()`;
  const result = await page('Runtime.evaluate', { expression: setup, awaitPromise: true });

  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || 'Ошибка отрисовки обложки');
  }

  const { data } = await page('Page.captureScreenshot', {
    format,
    quality: 86,
    clip: { x: 0, y: 0, ...size, scale },
  });

  await page('Runtime.evaluate', { expression: 'document.querySelector(".bs, .bc, .bl, .be")?.remove()' });

  return Buffer.from(data, 'base64');
};

const jobs = await buildJobs(process.argv.slice(2));
const profileDirectory = mkdtempSync(join(tmpdir(), 'og-cards-'));
const { chrome, send } = await connectToChrome(profileDirectory);
let failedCount = 0;

try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const page = (method, params) => send(method, params, sessionId);

  await page('Page.enable');
  await page('Emulation.setDeviceMetricsOverride', { ...COVER_SIZE, deviceScaleFactor: 1, mobile: false });
  // Любая страница сайта: нужны его шрифты и модуль отрисовки
  await page('Page.navigate', { url: `${ORIGIN}/blog` });
  await sleep(8000);

  for (const job of jobs) {
    try {
      const image = job.markup ? await renderMarkupInPage(page, job.markup) : await renderInPage(page, job.card);
      const photoNote = job.cover ? `фото: ${job.cover.photos.length}` : (job.card?.photoUrl ? 'с фото' : 'без фото');

      writeFileSync(job.output, image);
      console.log(`${job.name}: ${Math.round(image.length / 1024)} KB, ${photoNote}`);
    } catch (error) {
      failedCount += 1;
      console.error(`${job.name}: ${error.message}`);
    }
  }
} finally {
  await send('Browser.close').catch(() => {});
  chrome.kill();
  // Chrome дописывает профиль ещё мгновение после выхода
  rmSync(profileDirectory, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}

process.exit(failedCount ? 1 : 0);
