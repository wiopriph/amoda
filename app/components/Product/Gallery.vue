<script setup lang="ts">
import type { FavoriteProduct } from '~/composables/useFavorites';


type GallerySlide = {
  url: string
  alt: string
  index: number
};

const props = defineProps<{
  slides: GallerySlide[]
  productName: string
  badges?: string[] | null
  favoriteProduct?: FavoriteProduct | null
}>();

const FALLBACK_IMAGE = '/placeholder.webp';

const carouselRef = useTemplateRef('carousel');
const activeImageIndex = ref(0);
const isLightboxOpen = ref(false);

const hasSeveralSlides = computed(() => props.slides.length > 1);

// Смена цвета подменяет набор фото: возвращаемся к первому
watch(
  () => props.slides,
  () => {
    activeImageIndex.value = 0;
    carouselRef.value?.emblaApi?.scrollTo(0);
  },
  { flush: 'post' },
);

const setActiveImage = (index: number) => {
  activeImageIndex.value = index;
};

const selectImage = (index: number) => {
  activeImageIndex.value = index;
  carouselRef.value?.emblaApi?.scrollTo(index);
};
</script>

<template>
  <section class="w-full min-w-0">
    <div class="relative overflow-hidden rounded-2xl bg-neutral-100">
      <UCarousel
        v-if="slides.length"
        v-slot="{ item: slide }"
        ref="carousel"
        :items="slides"
        :arrows="hasSeveralSlides"
        :prev="{ color: 'neutral', variant: 'soft', size: 'lg' }"
        :next="{ color: 'neutral', variant: 'soft', size: 'lg' }"
        :ui="{
          container: 'flex w-full ms-0',
          item: 'basis-full shrink-0 ps-0'
        }"
        fade
        loop
        class="w-full overflow-hidden"
        @select="setActiveImage"
      >
        <div
          class="aspect-3/4 w-full cursor-zoom-in overflow-hidden lg:aspect-4/5"
          @click="isLightboxOpen = true"
        >
          <NuxtImg
            :src="slide.url"
            :alt="slide.alt"
            class="h-full w-full object-cover object-top"
          />
        </div>
      </UCarousel>

      <div
        v-else
        class="aspect-3/4 w-full overflow-hidden lg:aspect-4/5"
      >
        <NuxtImg
          :alt="`${productName} - imagem`"
          :src="FALLBACK_IMAGE"
          class="h-full w-full object-cover"
        />
      </div>

      <div
        v-if="hasSeveralSlides"
        class="absolute bottom-3 right-3 hidden rounded-full bg-black/40 px-2 py-1 text-xs font-semibold text-white backdrop-blur md:block"
      >
        {{ activeImageIndex + 1 }} / {{ slides.length }}
      </div>

      <!-- На телефоне по фото ведут точки, миниатюры только с md -->
      <div
        v-if="hasSeveralSlides"
        class="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 md:hidden"
      >
        <button
          v-for="dotSlide in slides"
          :key="dotSlide.index"
          :aria-label="`Foto ${dotSlide.index + 1}`"
          :class="activeImageIndex === dotSlide.index ? 'w-5 bg-white' : 'w-1.5 bg-white/60'"
          type="button"
          class="h-1.5 rounded-full shadow-[0_0_0_1px_rgba(0,0,0,0.12)] transition-all"
          @click.stop="selectImage(dotSlide.index)"
        />
      </div>

      <ProductBadges
        :badges="badges"
        class="absolute left-3 top-3 z-10"
      />

      <FavoriteToggle
        v-if="favoriteProduct?.id"
        :product="favoriteProduct"
        class="absolute right-3 top-3 z-10"
      />
    </div>

    <ProductGalleryLightbox
      v-model:open="isLightboxOpen"
      :images="slides"
      :startIndex="activeImageIndex"
      @select="selectImage"
    />

    <div
      v-if="hasSeveralSlides"
      class="mt-3 hidden gap-2 overflow-x-auto p-px md:flex"
    >
      <button
        v-for="(thumbnail, thumbnailIndex) in slides"
        :key="thumbnail.index"
        :class="activeImageIndex === thumbnailIndex
          ? 'border-neutral-900 opacity-100'
          : 'border-transparent opacity-60 hover:opacity-100'"
        type="button"
        class="h-[72px] w-14 flex-none overflow-hidden rounded-lg border transition"
        @click="selectImage(thumbnailIndex)"
      >
        <NuxtImg
          :src="thumbnail.url"
          :alt="thumbnail.alt"
          class="h-full w-full object-cover object-top"
          loading="lazy"
        />
      </button>
    </div>
  </section>
</template>
