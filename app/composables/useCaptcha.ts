import { waitForValue } from '~/utils/waitForValue';


// Turnstile проверяет посетителя пару секунд после загрузки и после каждого сброса:
// форма ждёт токен сама, а не просит нажать кнопку ещё раз
const CAPTCHA_WAIT_MS = 12000;

export const CAPTCHA_ERROR = 'Confirma que não és um robô.';

export const useCaptcha = () => {
  const { turnstileSiteKey } = useRuntimeConfig().public;

  const captchaToken = ref('');
  const captchaRef = ref<{ reset: () => void } | null>(null);
  const isCaptchaPending = ref(false);

  // undefined - капча выключена, null - проверка не прошла за отведённое время
  const takeCaptchaToken = async () => {
    if (!turnstileSiteKey) {
      return undefined;
    }

    isCaptchaPending.value = true;

    try {
      return await waitForValue(captchaToken, CAPTCHA_WAIT_MS);
    } finally {
      isCaptchaPending.value = false;
    }
  };

  // Токен одноразовый: после каждой попытки берём новый
  const resetCaptcha = () => captchaRef.value?.reset();

  return { captchaToken, captchaRef, isCaptchaPending, takeCaptchaToken, resetCaptcha };
};
