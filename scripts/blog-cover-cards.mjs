// Обложка статьи блога без фото: тот же бренд-фон, wordmark и заголовок, вместо снимков - карточки с данными.
// Результат пишется в public/blog-assets/<slug>/cover.webp (1600x900).
//
// Использование:
//   node scripts/blog-cover-cards.mjs <slug> "<ЗАГОЛОВОК КАПИТЕЛЬЮ>" "<карточка>" ... (от 2 до 4 карточек)
// Карточка: "КРУПНО|подпись=значение|подпись=значение".
// Пример:
//   node scripts/blog-cover-cards.mjs tabela-de-tamanhos-roupa-feminina "TABELA DE TAMANHOS EM CENTÍMETROS" "S|Busto=82–86|Cintura=62–66|Anca=88–92" "M|Busto=86–90|Cintura=66–70|Anca=92–96"
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const [slug, title, ...cardSpecs] = process.argv.slice(2);

if (!slug || !title || cardSpecs.length < 2 || cardSpecs.length > 4) {
  console.error('Нужно: <slug> "<ЗАГОЛОВОК>" и от 2 до 4 карточек "КРУПНО|подпись=значение|..."');
  process.exit(1);
}

const escapeXml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const cards = cardSpecs.map((spec) => {
  const [head, ...rows] = spec.split('|');

  return {
    head,
    rows: rows.map((row) => {
      const [label, value = ''] = row.split('=');

      return { label, value };
    }),
  };
});

const WIDTH = 1600;
const ROW_STEP = 100;
const FULL_ROWS = 3;
const rowCount = Math.max(...cards.map(card => card.rows.length));
// Карточка рассчитана на три строки; при меньшем числе укорачивается и остаётся по центру той же области
const CARD_HEIGHT = 600 - Math.max(0, FULL_ROWS - rowCount) * ROW_STEP;
const CARD_TOP = 220 + (600 - CARD_HEIGHT) / 2;
const GAP = 28;
// Карточка статьи в списке блога обрезает обложку до 4:3, поэтому данные держим в центральных 1200px
const SIDE = 216;
const cardWidth = (WIDTH - SIDE * 2 - GAP * (cards.length - 1)) / cards.length;
const TICK_STEP = 14;

// Шкала сантиметровой ленты по верхнему краю карточки: каждое пятое деление длиннее
const renderTape = (left) => {
  const ticks = [];

  for (let offset = TICK_STEP * 2, index = 0; offset < cardWidth - TICK_STEP; offset += TICK_STEP, index += 1) {
    const tickHeight = index % 5 === 0 ? 26 : 14;

    ticks.push(`<rect x="${left + offset}" y="${CARD_TOP + 56 - tickHeight}" width="2" height="${tickHeight}" fill="#831843" opacity="0.55"/>`);
  }

  return `<rect x="${left}" y="${CARD_TOP}" width="${cardWidth}" height="56" fill="#fbcfe8"/>${ticks.join('')}`;
};

const renderCard = (card, index) => {
  const left = SIDE + index * (cardWidth + GAP);
  const center = left + cardWidth / 2;
  const rowsTop = CARD_TOP + 300;
  // У Georgia цифры минускульные и проваливаются под базовую линию, для номеров берём шрифт с ровными
  const headFont = /^\d+$/.test(card.head) ? '\'Times New Roman\', Times, serif' : 'Georgia, serif';

  const rows = card.rows.map((row, rowIndex) => {
    const baseline = rowsTop + rowIndex * ROW_STEP;

    return `<text x="${center}" y="${baseline}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="22" letter-spacing="4" fill="#9d174d">${escapeXml(row.label.toUpperCase())}</text>
      <text x="${center}" y="${baseline + 48}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="bold" font-size="44" fill="#111111">${escapeXml(row.value)}</text>`;
  });

  return `<clipPath id="clip${index}"><rect x="${left}" y="${CARD_TOP}" width="${cardWidth}" height="${CARD_HEIGHT}" rx="24"/></clipPath>
    <g clip-path="url(#clip${index})">
      <rect x="${left}" y="${CARD_TOP}" width="${cardWidth}" height="${CARD_HEIGHT}" fill="#ffffff"/>
      ${renderTape(left)}
    </g>
    <text x="${center}" y="${CARD_TOP + 200}" text-anchor="middle" font-family="${headFont}" font-style="italic" font-size="150" fill="#831843">${escapeXml(card.head)}</text>
    <rect x="${center - 30}" y="${CARD_TOP + 232}" width="60" height="4" rx="2" fill="#f6339a"/>
    ${rows.join('')}`;
};

const cover = `<svg width="${WIDTH}" height="900" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fdf2f8"/>
      <stop offset="1" stop-color="#fbcfe8"/>
    </linearGradient>
  </defs>
  <rect width="${WIDTH}" height="900" fill="url(#g)"/>
  <circle cx="1480" cy="80" r="200" fill="#ffffff" opacity="0.35"/>
  <circle cx="120" cy="840" r="160" fill="#ffffff" opacity="0.25"/>
  <text x="800" y="110" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="60" fill="#111111">a<tspan font-family="Helvetica, Arial, sans-serif" font-style="normal" font-weight="bold">moda</tspan></text>
  <text x="800" y="168" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" letter-spacing="5" fill="#831843">${escapeXml(title)}</text>
  ${cards.map(renderCard).join('')}
</svg>`;

const output = await sharp(Buffer.from(cover)).webp({ quality: 88 }).toBuffer();
const outPath = resolve('public/blog-assets', slug, 'cover.webp');

writeFileSync(outPath, output);
console.log(`${outPath} (${Math.round(output.length / 1024)} KB)`);
