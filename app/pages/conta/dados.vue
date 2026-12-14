<script setup lang="ts">
import { formatAoPhone } from '#shared/utils/phone';


definePageMeta({ name: 'conta-dados', layout: 'account', middleware: 'account' });

const title = 'Os meus dados | Amoda';

useHead({
  title,
  meta: [
    { name: 'description', content: 'Nome, telefone e e-mail da tua conta Amoda.' },
    { name: 'robots', content: 'noindex, nofollow' },
  ],
});

const { signOut } = useAuth();
const { data: profile } = await useAccountProfile();
const toast = useToast();

const form = reactive({
  name: profile.value?.name || '',
});

const phoneLabel = computed(() => formatAoPhone(profile.value?.phone));

const isSaving = ref(false);
const isSigningOut = ref(false);

const save = async () => {
  isSaving.value = true;

  try {
    profile.value = await $fetch<typeof profile.value>('/api/account/profile', {
      method: 'PATCH',
      body: { name: form.name },
    });

    toast.add({ title: 'Dados guardados.', color: 'primary' });
  } catch (saveError: any) {
    toast.add({
      title: saveError?.data?.message || 'Não foi possível guardar. Tenta novamente.',
      color: 'error',
    });
  } finally {
    isSaving.value = false;
  }
};

const logout = async () => {
  isSigningOut.value = true;

  await signOut();
  await navigateTo({ name: 'index' });
};
</script>

<template>
  <div class="space-y-6 px-2 sm:px-0">
    <h1 class="heading-page">
      Os meus dados
    </h1>

    <dl class="divide-y divide-neutral-100 border-y border-neutral-100 text-sm">
      <div class="flex items-center justify-between gap-4 py-3">
        <dt class="text-muted">
          Telefone
        </dt>

        <dd class="text-highlighted">
          {{ phoneLabel || '-' }}
        </dd>
      </div>

      <div
        v-if="profile?.email"
        class="flex items-center justify-between gap-4 py-3"
      >
        <dt class="text-muted">
          E-mail
        </dt>

        <dd class="min-w-0 truncate text-highlighted">
          {{ profile.email }}
        </dd>
      </div>
    </dl>

    <UForm
      class="grid max-w-sm gap-4"
      @submit.prevent="save"
    >
      <UFormField
        label="Nome"
        help="Usamos o teu nome para confirmar os pedidos."
      >
        <UInput
          v-model="form.name"
          name="name"
          placeholder="Como te podemos chamar?"
          autocomplete="name"
          size="xl"
          class="w-full"
        />
      </UFormField>

      <UButton
        :loading="isSaving"
        type="submit"
        color="primary"
        size="xl"
        class="w-full justify-center sm:w-fit sm:px-10"
      >
        Guardar
      </UButton>
    </UForm>

    <div class="border-t border-neutral-100 pt-3">
      <UButton
        :loading="isSigningOut"
        variant="ghost"
        color="neutral"
        icon="i-lucide-log-out"
        class="-ml-2.5"
        @click="logout"
      >
        Sair da conta
      </UButton>
    </div>
  </div>
</template>
