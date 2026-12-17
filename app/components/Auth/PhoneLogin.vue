<script setup lang="ts">
import { vMaska } from 'maska/vue';
import { normalizeAoPhone, formatAoPhone } from '#shared/utils/phone';


// Вход по SMS: номер -> код. Используется на /entrar и прямо в чекауте
const props = withDefaults(defineProps<{
  compact?: boolean
  initialPhone?: string
}>(), {
  compact: false,
  initialPhone: '',
});

const emit = defineEmits<{ (event: 'success', user: any): void }>();

const { isLoading, error, signInWithPhone, verifyPhoneOtp } = useAuth();
const { captchaToken, captchaRef, isCaptchaPending, takeCaptchaToken, resetCaptcha } = useCaptcha();

const step = ref<'phone' | 'code'>('phone');
const phoneInput = ref(props.initialPhone);
const CODE_LENGTH = 6;
const codeDigits = ref<string[]>([]);
const phoneError = ref<string | null>(null);
const codeError = ref<string | null>(null);

const phone = computed(() => normalizeAoPhone(phoneInput.value));

const RESEND_SECONDS = 60;
const resendIn = ref(0);

let resendTimer: ReturnType<typeof setInterval> | null = null;

const startResendTimer = () => {
  resendIn.value = RESEND_SECONDS;

  if (resendTimer) {
    clearInterval(resendTimer);
  }

  resendTimer = setInterval(() => {
    resendIn.value -= 1;

    if (resendIn.value <= 0 && resendTimer) {
      clearInterval(resendTimer);
      resendTimer = null;
    }
  }, 1000);
};

onBeforeUnmount(() => {
  if (resendTimer) {
    clearInterval(resendTimer);
  }
});

const requestCode = async () => {
  phoneError.value = null;

  if (!phone.value) {
    phoneError.value = 'Indica um número válido em Angola (+244 e 9 dígitos).';

    return;
  }

  if (isCaptchaPending.value) {
    return;
  }

  error.value = null;

  const token = await takeCaptchaToken();

  // Ошибка капчи в общий error: он виден и на шаге кода, где есть "enviar novo código"
  if (token === null) {
    error.value = CAPTCHA_ERROR;

    return;
  }

  const ok = await signInWithPhone(phone.value, token);

  resetCaptcha();

  if (ok) {
    step.value = 'code';
    codeDigits.value = [];
    startResendTimer();
  }
};

const isVerifying = ref(false);

const confirmCode = async () => {
  if (isVerifying.value) {
    return;
  }

  codeError.value = null;

  const token = codeDigits.value.join('').replace(/\D/g, '');

  if (token.length !== CODE_LENGTH || !phone.value) {
    codeError.value = 'Introduz os 6 dígitos do código.';

    return;
  }

  isVerifying.value = true;

  try {
    const signedInUser = await verifyPhoneOtp(phone.value, token);

    if (signedInUser) {
      emit('success', signedInUser);
    }
  } finally {
    isVerifying.value = false;
  }
};

const changePhone = () => {
  step.value = 'phone';
  codeDigits.value = [];
  error.value = null;
};

const inputSize = computed(() => (props.compact ? 'lg' : 'xl'));

const onSubmit = () => (step.value === 'phone' ? requestCode() : confirmCode());
</script>

<template>
  <UForm
    class="flex flex-col gap-4"
    @submit.prevent="onSubmit"
  >
    <UFormField
      v-if="step === 'phone'"
      :error="phoneError || undefined"
      label="Número de telemóvel"
    >
      <UInput
        v-model="phoneInput"
        v-maska="'+244 ### ### ###'"
        :size="inputSize"
        name="phone"
        type="tel"
        inputmode="tel"
        autocomplete="tel"
        placeholder="+244 XXX XXX XXX"
        class="w-full"
      />
    </UFormField>

    <template v-else>
      <p class="text-sm leading-6 text-muted">
        Enviámos um código para
        <span
          class="font-medium text-highlighted"
          v-text="formatAoPhone(phone)"
        />.

        <UButton
          variant="link"
          color="neutral"
          size="sm"
          class="px-0 underline underline-offset-4"
          @click="changePhone"
        >
          Mudar número
        </UButton>
      </p>

      <UFormField
        :error="codeError || undefined"
        label="Código de 6 dígitos"
      >
        <UPinInput
          v-model="codeDigits"
          :length="CODE_LENGTH"
          :size="inputSize"
          type="number"
          placeholder="·"
          class="w-full"
          :ui="{ root: 'w-full gap-2', base: 'h-12 w-0 min-w-0 flex-1 text-lg font-medium' }"
          otp
          autofocus
          @complete="confirmCode"
        />
      </UFormField>
    </template>

    <!-- Один экземпляр на оба шага: токен одноразовый. На шаге кода капча нужна только для повторной отправки -->
    <AuthTurnstile
      ref="captchaRef"
      v-model="captchaToken"
      :class="{ 'order-last': step === 'code' }"
    />

    <UButton
      :loading="isLoading || isVerifying || isCaptchaPending"
      :size="inputSize"
      type="submit"
      color="primary"
      class="w-full justify-center"
    >
      {{ step === 'phone' ? 'Receber código por SMS' : 'Entrar' }}
    </UButton>

    <UAlert
      v-if="error"
      :description="error"
      color="error"
      variant="subtle"
      icon="i-heroicons-exclamation-triangle"
      class="text-sm"
    />

    <p
      v-if="step === 'code'"
      class="text-center text-sm text-muted"
    >
      <span v-if="resendIn > 0">
        Podes pedir outro código em {{ resendIn }}s
      </span>

      <UButton
        v-else
        :loading="isLoading || isCaptchaPending"
        variant="link"
        color="neutral"
        size="sm"
        class="underline underline-offset-4"
        @click="requestCode"
      >
        Enviar novo código
      </UButton>
    </p>
  </UForm>
</template>
