<script setup lang="ts">
definePageMeta({ name: 'entrar' });

const title = 'Entrar | Amoda';
const description = 'Entra na tua conta Amoda com o teu número de telemóvel. Enviamos um código por SMS.';

useHead({
  title,
  meta: [
    { name: 'description', content: description },
    { name: 'robots', content: 'noindex, nofollow' },
  ],
});

const { user, resolveHomeRoute } = useAuth();
const route = useRoute();

const redirectTarget = computed(() => (route.query.redirected_from as string) || null);

if (user.value) {
  await navigateTo(redirectTarget.value || resolveHomeRoute());
}

const onSignedIn = () => navigateTo(redirectTarget.value || resolveHomeRoute());

const benefits = ['Acompanha os teus pedidos', 'Guarda favoritos', 'Pedidos mais rápidos'];
</script>

<template>
  <UPage>
    <UPageBody>
      <div class="mx-auto grid max-w-5xl gap-10 px-2 sm:px-0 lg:grid-cols-2 lg:items-stretch lg:gap-16 lg:py-10">
        <section class="mx-auto w-full max-w-md lg:py-6">
          <p class="text-xs font-semibold uppercase tracking-[0.35em] text-muted">
            A tua conta
          </p>

          <h1 class="heading-page mt-3">
            Entra na Amoda
          </h1>

          <p class="mt-3 text-sm leading-6 text-muted sm:text-base">
            Só precisas do teu número. Enviamos um código por SMS, sem palavras-passe.
          </p>

          <AuthPhoneLogin
            class="mt-7"
            @success="onSignedIn"
          />

          <p class="mt-5 text-xs leading-5 text-muted">
            Ao entrar, aceitas os
            <NuxtLink :to="{ name: 'terms-of-use' }">
              <span
                class="underline underline-offset-2"
                v-text="'termos de uso'"
              />
            </NuxtLink>
            e a
            <NuxtLink :to="{ name: 'privacy-policy' }">
              <span
                class="underline underline-offset-2"
                v-text="'política de privacidade'"
              />
            </NuxtLink>

            <span>.</span>
          </p>
        </section>

        <aside class="flex flex-col justify-center bg-neutral-50 px-6 py-8 sm:px-10 lg:px-12">
          <p class="text-xs font-semibold uppercase tracking-[0.35em] text-muted">
            Com a tua conta
          </p>

          <ol class="mt-5 divide-y divide-neutral-200">
            <li
              v-for="(benefit, index) in benefits"
              :key="benefit"
              class="flex items-baseline gap-5 py-4"
            >
              <span
                class="font-display text-2xl text-muted"
                v-text="`0${index + 1}`"
              />

              <span
                class="font-display text-xl text-highlighted sm:text-2xl"
                v-text="benefit"
              />
            </li>
          </ol>
        </aside>
      </div>
    </UPageBody>
  </UPage>
</template>
