<script setup lang="ts">
import { BASE_COLORS } from '#shared/constants/colors';


type VariantForm = {
  id?: number | string | null
  product_id?: number | string | null
  color?: string | null
  price?: number | string | null
  active?: boolean
};

const colorItems = BASE_COLORS.map(color => ({ label: color.label, value: color.value }));

const props = withDefaults(defineProps<{
  modelValue: VariantForm
  open?: boolean
}>(), {
  open: false,
});

const variantForm = reactive<VariantForm>({ ...props.modelValue });

watch(
  () => props.modelValue,
  (modelValue) => {
    Object.assign(variantForm, modelValue);
  },
);

const emit = defineEmits<{
  'update:open': [open: boolean]
  save: [variantForm: VariantForm]
}>();

const isSavingVariant = ref(false);
const modalTitle = computed(() => variantForm.id ? 'Editar variante' : 'Adicionar variante');
const submitLabel = computed(() => variantForm.id ? 'Guardar' : 'Adicionar');

watch(
  () => props.open,
  () => {
    isSavingVariant.value = false;
  },
);

const saveVariant = () => {
  isSavingVariant.value = true;

  emit('save', variantForm);
};

const closeModal = () => emit('update:open', false);
</script>

<template>
  <UModal
    :open="props.open"
    :title="modalTitle"
    @update:open="closeModal"
  >
    <template #body>
      <UForm class="space-y-4">
        <UFormField
          label="Cor"
          class="w-full"
        >
          <USelectMenu
            :modelValue="variantForm.color ?? undefined"
            :items="colorItems"
            valueKey="value"
            placeholder="Selecionar cor..."
            :searchInput="{ placeholder: 'Pesquisar cor...' }"
            class="w-full"
            @update:model-value="variantForm.color = $event"
          >
            <template #leading>
              <ColorSwatch
                v-if="variantForm.color"
                :color="variantForm.color"
                :size="16"
              />
            </template>

            <template #item-leading="{ item }">
              <ColorSwatch
                :color="item.value"
                :size="16"
              />
            </template>
          </USelectMenu>
        </UFormField>

        <UFormField
          label="Preço"
          required
          class="w-full"
        >
          <UInput
            :modelValue="variantForm.price ?? undefined"
            type="number"
            class="w-full"
            @update:model-value="variantForm.price = $event"
          />
        </UFormField>

        <UFormField
          label="Ativa"
          class="w-full"
        >
          <UCheckbox
            v-model="variantForm.active"
            label="Ativa"
            class="w-full"
          />
        </UFormField>

        <div class="flex justify-end gap-2">
          <UButton
            variant="ghost"
            @click="closeModal"
          >
            Cancelar
          </UButton>

          <UButton
            :loading="isSavingVariant"
            color="primary"
            @click="saveVariant"
          >
            {{ submitLabel }}
          </UButton>
        </div>
      </UForm>
    </template>
  </UModal>
</template>
