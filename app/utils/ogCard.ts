// Карточка для шаринга 1200x630: слева текст на светлом фоне, справа фото во всю высоту.
// Здесь только расчёты без canvas, чтобы их можно было проверять тестами.

export const OG_CARD = {
  width: 1200,
  height: 630,
  photoWidth: 472,
  paddingX: 72,
  paddingY: 64,
  background: '#f6f4f0',
  ink: '#141414',
  mutedInk: 'rgba(20, 20, 20, 0.6)',
} as const;

export const OG_TEXT_WIDTH = OG_CARD.width - OG_CARD.photoWidth - OG_CARD.paddingX * 2;
// Без фото текст занимает кадр шире, но не до края: длинная строка на всю ширину читается хуже
export const OG_TEXT_WIDTH_WIDE = 900;
export const OG_CARD_FOOTER = 'Experimenta antes de pagar · amoda.ao';

// От крупного к мелкому: берём первый кегль, в который название влезает целиком
const TITLE_STEPS = [
  { fontSize: 84, maxLines: 2 },
  { fontSize: 72, maxLines: 3 },
  { fontSize: 62, maxLines: 3 },
  { fontSize: 54, maxLines: 3 },
  { fontSize: 46, maxLines: 4 },
] as const;

const ELLIPSIS = '…';

export type MeasureText = (text: string, fontSize: number) => number;

export type OgTitleLayout = {
  fontSize: number
  lines: string[]
};

const wrapWords = (words: string[], fontSize: number, maxWidth: number, measureText: MeasureText): string[] => {
  const lines: string[] = [];

  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;

    if (currentLine && measureText(candidate, fontSize) > maxWidth) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = candidate;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
};

const truncateLine = (line: string, fontSize: number, maxWidth: number, measureText: MeasureText): string => {
  let text = line;

  // Сначала убираем слова целиком; по буквам режем только одно слишком длинное слово
  while (text.includes(' ') && measureText(`${text}${ELLIPSIS}`, fontSize) > maxWidth) {
    text = text.slice(0, text.lastIndexOf(' '));
  }

  while (text.length > 1 && measureText(`${text}${ELLIPSIS}`, fontSize) > maxWidth) {
    text = text.slice(0, -1).trimEnd();
  }

  return `${text}${ELLIPSIS}`;
};

export const fitOgTitle = (title: string, measureText: MeasureText, maxWidth: number = OG_TEXT_WIDTH): OgTitleLayout => {
  const words = title.trim().split(/\s+/)
    .filter(Boolean);

  for (const step of TITLE_STEPS) {
    const lines = wrapWords(words, step.fontSize, maxWidth, measureText);
    const isEveryLineFitting = lines.every(line => measureText(line, step.fontSize) <= maxWidth);

    if (lines.length <= step.maxLines && isEveryLineFitting) {
      return { fontSize: step.fontSize, lines };
    }
  }

  const smallestStep = TITLE_STEPS[TITLE_STEPS.length - 1]!;
  const allLines = wrapWords(words, smallestStep.fontSize, maxWidth, measureText);
  const visibleLines = allLines.slice(0, smallestStep.maxLines);
  const isCut = allLines.length > smallestStep.maxLines;

  return {
    fontSize: smallestStep.fontSize,
    lines: visibleLines.map((line, lineIndex) => {
      const isLastLine = lineIndex === visibleLines.length - 1;
      const isTooWide = measureText(line, smallestStep.fontSize) > maxWidth;

      return (isLastLine && isCut) || isTooWide ?
        truncateLine(line, smallestStep.fontSize, maxWidth, measureText) :
        line;
    }),
  };
};

type OgVariant = {
  active?: boolean | null
  images?: { url: string; position?: number | null }[] | null
};

// То же фото, что открывает галерею на странице товара: первое у первого активного варианта с фото
export const pickOgPhotoUrl = (variants: OgVariant[] | null | undefined): string | null => {
  const candidates = (variants ?? []).filter(variant => variant.images?.length);
  const variant = candidates.find(candidate => candidate.active !== false) ?? candidates[0];

  if (!variant?.images?.length) {
    return null;
  }

  const [firstImage] = [...variant.images].sort((left, right) => (left.position ?? 0) - (right.position ?? 0));

  return firstImage?.url ?? null;
};

type CategoryPhotoCandidate = {
  categoryId: number
  photoUrl: string
};

// Фото-кандидаты для карточки категории. Товары приходят от свежих к старым; сначала идут
// товары самой категории, затем по одному из каждой подкатегории по кругу, от крупных к мелким:
// иначе у корневой категории все кандидаты оказываются из одной подкатегории с последним завозом
export const pickCategoryOgPhotos = (
  candidates: CategoryPhotoCandidate[],
  ownCategoryId: number,
  limit: number,
): string[] => {
  const queues = new Map<number, string[]>();

  for (const candidate of candidates) {
    queues.set(candidate.categoryId, [...(queues.get(candidate.categoryId) ?? []), candidate.photoUrl]);
  }

  const ownPhotos = queues.get(ownCategoryId) ?? [];

  queues.delete(ownCategoryId);

  const subcategoryQueues = [...queues.values()].sort((left, right) => right.length - left.length);
  const longestQueue = Math.max(0, ...subcategoryQueues.map(queue => queue.length));
  const photos = [...ownPhotos];

  for (let round = 0; round < longestQueue; round += 1) {
    for (const queue of subcategoryQueues) {
      if (queue[round]) {
        photos.push(queue[round]!);
      }
    }
  }

  return [...new Set(photos)].slice(0, limit);
};
