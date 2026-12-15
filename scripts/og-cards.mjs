// Карточки для шаринга (og:image, 1200x630) главной и блога в том же стиле, что у товаров и категорий.
// Рисует тот же код, что и админка (app/utils/ogCardCanvas.ts): скрипт открывает запущенный dev-сервер
// в headless Chrome и вызывает его оттуда, поэтому нужны `npm run dev` и установленный Chrome.
//
// Использование:
//   node scripts/og-cards.mjs                 - главная, раздел блога и все статьи
//   node scripts/og-cards.mjs home blog       - только главная и раздел блога
//   node scripts/og-cards.mjs <slug> <slug>   - только эти статьи
// Своё фото для статьи: положить og-photo.webp в public/blog-assets/<slug>/.
// Свой Chrome: CHROME_PATH=/path/to/chrome, свой адрес dev-сервера: OG_ORIGIN=http://localhost:3000
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const ORIGIN = process.env.OG_ORIGIN || 'http://localhost:3000';
const CHROME_PATH = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DEBUG_PORT = 9377;
const BLOG_DIR = resolve('content/blog');
const ASSETS_DIR = resolve('public/blog-assets');
const BLOG_FOOTER = 'amoda.ao/blog';
const CATEGORY_PHOTOS_LIMIT = 24;
// Выше этого отношения сторон - скриншот телефона, а не фото вещи
const MAX_PORTRAIT_RATIO = 2;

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

// Стабильный выбор по slug; уже занятые в этом запуске фото пропускаются, чтобы карточки не повторялись
const pickBySlug = (photos, slug) => {
  const hash = [...slug].reduce((sum, character) => (sum * 31 + character.charCodeAt(0)) % 100003, 7);
  const ordered = photos.map((_, index) => photos[(hash + index) % photos.length]);
  const photo = ordered.find(candidate => !usedPhotos.has(candidate)) || ordered[0];

  usedPhotos.add(photo);

  return photo;
};

const findOwnPhoto = async (slug) => {
  const directory = join(ASSETS_DIR, slug);

  if (!existsSync(directory)) {
    return null;
  }

  const names = readdirSync(directory).filter(name => /\.(webp|jpe?g|png)$/.test(name) && !/^(cover|og)\./.test(name)).sort();
  const manualPhoto = names.find(name => name.startsWith('og-photo.'));

  if (manualPhoto) {
    return `/blog-assets/${slug}/${manualPhoto}`;
  }

  for (const name of names) {
    const { width, height } = await sharp(join(directory, name)).metadata();

    if (height > width && height / width < MAX_PORTRAIT_RATIO) {
      return `/blog-assets/${slug}/${name}`;
    }
  }

  return null;
};

const fetchCategoryPhotos = async (categorySlug) => {
  const response = await fetch(`${ORIGIN}/api/blog/category-preview?slug=${categorySlug}&limit=${CATEGORY_PHOTOS_LIMIT}`);

  if (!response.ok) {
    return [];
  }

  return ((await response.json()).items || []).map(item => item.image).filter(Boolean);
};

const findCategoryPhoto = async (categorySlugs, slug) => {
  const photos = [...new Set((await Promise.all(categorySlugs.map(fetchCategoryPhotos))).flat())];

  return photos.length ? pickBySlug(photos, slug) : null;
};

// По порядку: og-photo.* в папке статьи (ручной выбор), её первое портретное фото,
// фото из её категорий каталога, иначе карточка без фото
const findArticlePhoto = async (slug, categories) => {
  return await findOwnPhoto(slug) || await findCategoryPhoto(categories, slug);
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
      const photoUrl = (await fetchCategoryPhotos(photoCategory))[photoIndex] || null;

      jobs.push({ name, output, card: { ...card, photoUrl } });
      continue;
    }

    if (!allSlugs.includes(name)) {
      throw new Error(`Нет статьи content/blog/${name}.md`);
    }

    const { title, categories } = readFrontmatter(name);

    jobs.push({
      name,
      output: join(ASSETS_DIR, name, 'og.jpg'),
      card: { title, kicker: 'Blog', footer: BLOG_FOOTER, photoUrl: await findArticlePhoto(name, categories) },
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

const jobs = await buildJobs(process.argv.slice(2));
const profileDirectory = mkdtempSync(join(tmpdir(), 'og-cards-'));
const { chrome, send } = await connectToChrome(profileDirectory);
let failedCount = 0;

try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const page = (method, params) => send(method, params, sessionId);

  await page('Page.enable');
  // Любая страница сайта: нужны его шрифты и модуль отрисовки
  await page('Page.navigate', { url: `${ORIGIN}/blog` });
  await sleep(8000);

  for (const job of jobs) {
    try {
      const image = await renderInPage(page, job.card);

      writeFileSync(job.output, image);
      console.log(`${job.name}: ${Math.round(image.length / 1024)} KB, ${job.card.photoUrl ? 'с фото' : 'без фото'}`);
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
