// Шаблоны обложек статей блога (1200x900) и картинки для шаринга, собранной из обложки.
// Заголовка статьи на обложке нет: он стоит под ней в списке.
// Разметку рисует headless Chrome поверх страницы сайта, поэтому шрифты берутся сайтовые.

export const COVER_SIZE = { width: 1200, height: 900 };
// Картинка для шаринга: обложка, ужатая до высоты кадра, и полоса бренда слева
export const SHARE_SIZE = { width: 1200, height: 630 };
// Квадратный логотип для разметки schema.org: рисуется в 512 и снимается в 4 раза крупнее (2048)
export const LOGO_SIZE = { width: 512, height: 512 };
export const LOGO_SCALE = 4;
// Картинка страницы ошибки: рисуется в 500 и снимается вдвое крупнее (1000x1000)
export const ERROR_SIZE = { width: 500, height: 500 };
export const ERROR_SCALE = 2;

export const COVER_COLORS = {
  paper: { background: '#f6f4f0', ink: '#141414' },
  sand: { background: '#e9e2d6', ink: '#141414' },
  clay: { background: '#d8c7b6', ink: '#141414' },
  taupe: { background: '#bfae9d', ink: '#141414' },
  sage: { background: '#b3b8a8', ink: '#141414' },
  stone: { background: '#2c2a28', ink: '#f6f4f0' },
  ink: { background: '#141414', ink: '#f6f4f0' },
};

// У moldura слово белое, на paper и sand оно теряется: для неё брать clay, taupe, sage, stone или ink

// Сколько фото нужно каждому типу
export const COVER_PHOTO_COUNT = { foto: 1, triptico: 3, dupla: 2, moldura: 1, numero: 1, palavra: 0 };

export const COVER_CSS = `
  .bc { position: fixed; inset: 0; z-index: 2147483647; width: 1200px; height: 900px; overflow: hidden; display: flex;
    font-family: 'Hanken Grotesk', sans-serif; line-height: 1.2; }
  .bc * { box-sizing: border-box; margin: 0; }
  .bc img { display: block; max-width: none; object-fit: cover; object-position: top; }
  .bc-serif { font-family: 'Fraunces', serif; font-weight: 300; letter-spacing: -0.03em; line-height: 0.95; }
  .bc-caps { font-size: 34px; letter-spacing: 0.28em; text-transform: uppercase; font-weight: 500; opacity: 0.6; }
  .bc-foto img { width: 100%; height: 100%; }
  .bc-triptico { gap: 10px; background: #fff; }
  .bc-triptico img { flex: 1; width: 0; height: 100%; }
  .bc-palavra { flex-direction: column; justify-content: space-between; padding: 76px 82px; }
  .bc-palavra .bc-fit { width: 1036px; max-height: 560px; }
  .bc-moldura { align-items: center; justify-content: center; }
  .bc-moldura img { height: 82%; aspect-ratio: 3 / 4; }
  .bc-moldura .bc-word { position: absolute; font-style: italic; font-size: 220px; white-space: nowrap; }
  .bc-moldura .bc-caps { position: absolute; left: 62px; bottom: 62px; opacity: 1; }
  .bc-numero .bc-left { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 68px 74px; }
  .bc-numero .bc-fit { width: 500px; max-height: 520px; }
  .bc-numero img { flex: none; width: 46%; height: 100%; }
  .bc-dupla img { position: absolute; width: 38%; aspect-ratio: 3 / 4; }
  .bc-dupla .bc-caps { position: absolute; left: 9%; bottom: 9%; width: 36%; line-height: 1.5; }
  .bs { position: fixed; inset: 0; z-index: 2147483647; width: 1200px; height: 630px; overflow: hidden; background: #f6f4f0; color: #141414;
    font-family: 'Hanken Grotesk', sans-serif; }
  .bs * { box-sizing: border-box; margin: 0; }
  .bs-panel { position: absolute; left: 0; top: 0; width: 360px; height: 630px; padding: 56px 44px; display: flex; flex-direction: column; justify-content: space-between;
    border-right: 1px solid rgba(20, 20, 20, 0.12); }
  .bs-panel img { display: block; height: 36px; width: auto; }
  .bs-kicker { font-size: 13px; letter-spacing: 0.28em; text-transform: uppercase; font-weight: 500; opacity: 0.6; }
  .bs-title { margin-top: 16px; width: 272px; max-height: 330px; font-family: 'Fraunces', serif; font-weight: 400; letter-spacing: -0.02em; line-height: 1.12; }
  .bs-cover { position: absolute; left: 360px; top: 0; width: 840px; height: 630px; overflow: hidden; }
  .bs-cover .bc { position: absolute; inset: auto; left: 0; top: 0; z-index: auto; transform: scale(0.7); transform-origin: top left; }
  .bl { position: fixed; left: 0; top: 0; z-index: 2147483647; width: 512px; height: 512px; background: #f6f4f0; color: #141414;
    font-family: 'Hanken Grotesk', sans-serif; }
  .bl img { position: absolute; left: 106px; top: 187px; display: block; width: 300px; height: auto; }
  .bl-caps { position: absolute; left: 0; right: 0; bottom: 56px; padding-left: 0.28em; text-align: center; font-size: 11px; letter-spacing: 0.28em;
    text-transform: uppercase; font-weight: 500; opacity: 0.6; }
  .be { position: fixed; left: 0; top: 0; z-index: 2147483647; width: 500px; height: 500px; display: flex; align-items: center; justify-content: center;
    background: #141414; color: #f6f4f0; font-family: 'Fraunces', serif; font-weight: 300; font-size: 190px; letter-spacing: -0.03em; line-height: 1; }
`;

const escapeHtml = text => String(text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const caps = text => (text ? `<div class="bc-caps">${escapeHtml(text)}</div>` : '<div></div>');
const colorStyle = color => `background:${COVER_COLORS[color].background};color:${COVER_COLORS[color].ink}`;

const TEMPLATES = {
  foto: ({ photos }) => `<div class="bc bc-foto"><img src="${photos[0]}"></div>`,

  triptico: ({ photos }) => `<div class="bc bc-triptico">${photos.map(photo => `<img src="${photo}">`).join('')}</div>`,

  // Крупный текст без фото; кегль подгоняется под блок функцией fitCoverText
  palavra: ({ text, kicker, note, color = 'ink' }) => `<div class="bc bc-palavra" style="${colorStyle(color)}">
    ${caps(kicker)}<div class="bc-serif bc-fit" data-max="300">${escapeHtml(text)}</div>${caps(note)}</div>`,

  // Фото на цветном поле; слово курсивом заходит на фото: сверху справа или снизу слева
  moldura: ({ photos, text, kicker, color = 'clay' }) => {
    const isDark = COVER_COLORS[color].ink !== '#141414';
    const wordStyle = isDark ?
      'left:56px;bottom:20px;color:#f6f4f0;opacity:0.4' :
      'right:56px;top:34px;color:#ffffff;opacity:0.95';

    return `<div class="bc bc-moldura" style="${colorStyle(color)}">
      <img src="${photos[0]}">${text ? `<div class="bc-serif bc-word" style="${wordStyle}">${escapeHtml(text)}</div>` : ''}
      ${isDark || !kicker ? '' : caps(kicker)}</div>`;
  },

  numero: ({ photos, text, kicker, note, color = 'paper' }) => `<div class="bc bc-numero" style="${colorStyle(color)}">
    <div class="bc-left">${caps(kicker)}<div class="bc-serif bc-fit" data-max="520">${escapeHtml(text)}</div>${caps(note)}</div>
    <img src="${photos[0]}"></div>`,

  dupla: ({ photos, note, color = 'paper' }) => `<div class="bc bc-dupla" style="${colorStyle(color)}">
    <img src="${photos[0]}" style="left:9%;top:8%"><img src="${photos[1]}" style="right:9%;bottom:8%">${note ? caps(note) : ''}</div>`,
};

export const COVER_STYLES = Object.keys(TEMPLATES);

export const buildCoverHtml = cover => TEMPLATES[cover.style](cover);

export const buildShareHtml = (cover, title) => `<div class="bs">
  <div class="bs-panel">
    <img src="/logo.svg" alt="">
    <div><div class="bs-kicker">Blog</div><div class="bs-title bc-fit" data-max="40" data-min="22">${escapeHtml(title)}</div></div>
    <div class="bs-kicker">amoda.ao/blog</div>
  </div>
  <div class="bs-cover">${buildCoverHtml(cover)}</div>
</div>`;

export const buildLogoHtml = () => `<div class="bl">
  <img src="/logo.svg" alt="">
  <div class="bl-caps">Moda feminina · Luanda</div>
</div>`;

// Только код ошибки по центру: на телефоне картинка обрезается до 4:3 по центру
export const buildErrorHtml = code => `<div class="be">${code}</div>`;

// Выполняется в странице: уменьшает кегль, пока текст не поместится в свой блок
export const FIT_COVER_TEXT = `(() => {
  for (const element of document.querySelectorAll('.bc-fit')) {
    let fontSize = Number(element.dataset.max);
    const minSize = Number(element.dataset.min || 60);
    const step = Math.max(1, Math.round(fontSize / 50));
    const maxHeight = parseFloat(getComputedStyle(element).maxHeight);

    element.style.fontSize = fontSize + 'px';

    while (fontSize > minSize && (element.scrollWidth > element.clientWidth || element.scrollHeight > maxHeight)) {
      fontSize -= step;
      element.style.fontSize = fontSize + 'px';
    }
  }
})()`;
