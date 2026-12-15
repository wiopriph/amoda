import { OG_CARD, OG_CARD_FOOTER, OG_TEXT_WIDTH, OG_TEXT_WIDTH_WIDE, fitOgTitle } from '~/utils/ogCard';

// Отрисовка карточки для шаринга в браузере админки: сервер (Cloudflare Workers) картинки не рисует

const SERIF = 'Fraunces';
const SANS = '\'Hanken Grotesk\'';
const LOGO_URL = '/logo.svg';
const LOGO_HEIGHT = 44;
const LOGO_RATIO = 1919 / 647;
const KICKER_SIZE = 17;
const FOOTER_SIZE = 14;
const TITLE_LINE_HEIGHT = 1.06;
const KICKER_GAP = 22;
const CAPS_TRACKING = 0.28;
const TITLE_TRACKING = -0.02;

type OgCardInput = {
  title: string
  kicker: string
  // Без фото карточка чисто типографская
  photoUrl?: string | null
  footer?: string
};

const loadLogo = () => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();

  image.onload = () => resolve(image);
  image.onerror = () => reject(new Error('Não foi possível carregar o logótipo.'));
  image.src = LOGO_URL;
});

const loadPhoto = async (photoUrl: string): Promise<ImageBitmap> => {
  const response = await fetch(photoUrl);

  if (!response.ok) {
    throw new Error('Não foi possível carregar a foto do produto.');
  }

  return createImageBitmap(await response.blob());
};

// letterSpacing есть не во всех браузерах; без него текст просто идёт плотнее
const setTracking = (context: CanvasRenderingContext2D, fontSize: number, tracking: number) => {
  (context as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${(fontSize * tracking).toFixed(2)}px`;
};

export async function renderOgCard({ title, kicker, photoUrl, footer = OG_CARD_FOOTER }: OgCardInput): Promise<Blob> {
  const [logo, photo] = await Promise.all([
    loadLogo(),
    photoUrl ? loadPhoto(photoUrl) : null,
    document.fonts.load(`400 84px ${SERIF}`),
    document.fonts.load(`500 ${KICKER_SIZE}px ${SANS}`),
  ]);

  const canvas = document.createElement('canvas');

  canvas.width = OG_CARD.width;
  canvas.height = OG_CARD.height;

  const context = canvas.getContext('2d');

  if (!context) {
    photo?.close();
    throw new Error('Canvas indisponível neste navegador.');
  }

  context.fillStyle = OG_CARD.background;
  context.fillRect(0, 0, OG_CARD.width, OG_CARD.height);

  if (photo) {
    // Фото кадрируется сверху: на портретных снимках так остаются лицо и верх вещи
    const photoScale = Math.max(OG_CARD.photoWidth / photo.width, OG_CARD.height / photo.height);
    const sourceWidth = OG_CARD.photoWidth / photoScale;
    const sourceHeight = OG_CARD.height / photoScale;

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';

    context.drawImage(
      photo,
      (photo.width - sourceWidth) / 2,
      0,
      sourceWidth,
      sourceHeight,
      OG_CARD.width - OG_CARD.photoWidth,
      0,
      OG_CARD.photoWidth,
      OG_CARD.height,
    );

    photo.close();
  }

  context.drawImage(logo, OG_CARD.paddingX, OG_CARD.paddingY, LOGO_HEIGHT * LOGO_RATIO, LOGO_HEIGHT);

  context.textBaseline = 'alphabetic';

  const measureTitle = (text: string, fontSize: number) => {
    context.font = `400 ${fontSize}px ${SERIF}`;
    setTracking(context, fontSize, TITLE_TRACKING);

    return context.measureText(text).width;
  };

  const layout = fitOgTitle(title, measureTitle, photo ? OG_TEXT_WIDTH : OG_TEXT_WIDTH_WIDE);
  const lineHeight = layout.fontSize * TITLE_LINE_HEIGHT;
  const blockHeight = KICKER_SIZE + KICKER_GAP + lineHeight * layout.lines.length;
  const areaTop = OG_CARD.paddingY + LOGO_HEIGHT;
  const areaBottom = OG_CARD.height - OG_CARD.paddingY - FOOTER_SIZE;
  const blockTop = areaTop + (areaBottom - areaTop - blockHeight) / 2;

  context.fillStyle = OG_CARD.mutedInk;
  context.font = `500 ${KICKER_SIZE}px ${SANS}`;
  setTracking(context, KICKER_SIZE, CAPS_TRACKING);
  context.fillText(kicker.toUpperCase(), OG_CARD.paddingX, blockTop + KICKER_SIZE);

  context.fillStyle = OG_CARD.ink;
  context.font = `400 ${layout.fontSize}px ${SERIF}`;
  setTracking(context, layout.fontSize, TITLE_TRACKING);

  for (const [lineIndex, line] of layout.lines.entries()) {
    const baseline = blockTop + KICKER_SIZE + KICKER_GAP + lineHeight * lineIndex + layout.fontSize * 0.86;

    context.fillText(line, OG_CARD.paddingX, baseline);
  }

  context.fillStyle = OG_CARD.mutedInk;
  context.font = `500 ${FOOTER_SIZE}px ${SANS}`;
  setTracking(context, FOOTER_SIZE, CAPS_TRACKING);
  context.fillText(footer.toUpperCase(), OG_CARD.paddingX, OG_CARD.height - OG_CARD.paddingY);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.88);
  });

  if (!blob) {
    throw new Error('Não foi possível gerar a imagem de partilha.');
  }

  return blob;
}
