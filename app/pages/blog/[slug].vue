<script setup lang="ts">
import { BLOG_AUTHOR, getBlogArticleOgImage } from '~/constants/blog';
import { formatDate } from '~/utils/formatDate';


definePageMeta({ name: 'blog-slug' });

const route = useRoute();
const requestUrl = useRequestURL();

const articleSlug = computed(() => String(route.params.slug || ''));
const articlePath = computed(() => `/blog/${articleSlug.value}`);

// Драфты видны только в dev — в prod отдаём 404
const showDrafts = import.meta.dev;

const { data: article } = await useAsyncData(
  `blog-article-${articleSlug.value}`,
  () => queryCollection('blog').path(articlePath.value)
    .first(),
);

if (!article.value || (!showDrafts && article.value.draft)) {
  throw createError({ statusCode: 404 });
}

// Связанные статьи: related из frontmatter, при пустом — свежие статьи того же cluster
const { data: relatedArticles } = await useAsyncData(
  `blog-related-${articleSlug.value}`,
  async () => {
    const relatedPaths = (article.value!.related || [])
      .map(relatedSlug => `/blog/${String(relatedSlug).replace(/^\/?(blog\/)?/, '')}`);

    let relatedQuery = queryCollection('blog')
      .where('path', '<>', articlePath.value);

    if (!showDrafts) {
      relatedQuery = relatedQuery.where('draft', '=', false);
    }

    if (relatedPaths.length) {
      relatedQuery = relatedQuery.where('path', 'IN', relatedPaths);
    } else {
      relatedQuery = relatedQuery.where('cluster', '=', article.value!.cluster);
    }

    return relatedQuery
      .order('publishedAt', 'DESC')
      .select('path', 'title', 'description', 'cover')
      .limit(3)
      .all();
  },
);

// Имена категорий магазина для блока перелинковки (fallback — из slug)
type StoreCategory = {
  slug: string
  name: string
};

const { data: storeCategories } = await useFetch<StoreCategory[]>('/api/categories/list', {
  key: 'blog-store-categories',
});

const slugToLabel = (slug: string) =>
  slug.replace(/-/g, ' ').replace(/^\p{L}/u, char => char.toUpperCase());

const categoryLinks = computed(() =>
  (article.value?.categories || []).map((categoryPath) => {
    const slug = String(categoryPath).replace(/\/+$/, '')
      .split('/')
      .pop() || '';
    const match = (storeCategories.value || []).find(category => category.slug === slug);

    return {
      to: `/category/${slug}`,
      label: match?.name || slugToLabel(slug),
    };
  }),
);

// TOC только по H2
const tocLinks = computed(() =>
  (article.value?.body?.toc?.links || []).filter(link => link.depth === 2),
);

const faqEntries = computed(() => article.value?.faq || []);


// --- SEO ---

const title = computed(() => `${article.value!.title} | Amoda`);
const description = computed(() => article.value!.description || '');
const canonicalUrl = computed(() => new URL(articlePath.value, 'https://amoda.ao').href);
// Карточка есть у каждой статьи: это проверяет tests/blogOgCards.test.ts
const ogImage = computed(() => new URL(getBlogArticleOgImage(articleSlug.value), 'https://amoda.ao').href);

const articleSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: article.value!.title,
  description: description.value,
  mainEntityOfPage: canonicalUrl.value,
  image: ogImage.value,
  datePublished: new Date(article.value!.publishedAt).toISOString(),
  dateModified: new Date(article.value!.updatedAt).toISOString(),
  author: {
    '@type': 'Person',
    name: BLOG_AUTHOR.name,
  },
  publisher: {
    '@type': 'Organization',
    name: 'Amoda',
    url: 'https://amoda.ao',
    logo: {
      '@type': 'ImageObject',
      url: 'https://amoda.ao/logo.webp',
    },
  },
}));

const faqSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqEntries.value.map(faqEntry => ({
    '@type': 'Question',
    name: faqEntry.q,
    acceptedAnswer: { '@type': 'Answer', text: faqEntry.a },
  })),
}));

const breadcrumbSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Página inicial', item: 'https://amoda.ao/' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://amoda.ao/blog' },
    { '@type': 'ListItem', position: 3, name: article.value!.title, item: canonicalUrl.value },
  ],
}));

useHead(() => ({
  title: title.value,
  meta: [
    { name: 'description', content: description.value },
    { property: 'og:type', content: 'article' },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:title', content: title.value },
    { property: 'og:description', content: description.value },
    { property: 'og:image', content: ogImage.value },
    { property: 'og:image:secure_url', content: ogImage.value },
    { property: 'article:published_time', content: new Date(article.value!.publishedAt).toISOString() },
    { property: 'article:modified_time', content: new Date(article.value!.updatedAt).toISOString() },
    { property: 'article:author', content: BLOG_AUTHOR.name },
    { name: 'twitter:title', content: title.value },
    { name: 'twitter:description', content: description.value },
    { name: 'twitter:image', content: ogImage.value },
  ],
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
  ],
  script: [
    { type: 'application/ld+json' as const, innerHTML: JSON.stringify(articleSchema.value) },
    ...(faqEntries.value.length ?
      [{ type: 'application/ld+json' as const, innerHTML: JSON.stringify(faqSchema.value) }] :
      []),
    { type: 'application/ld+json' as const, innerHTML: JSON.stringify(breadcrumbSchema.value) },
  ],
}));

const faqAccordionItems = computed(() =>
  faqEntries.value.map(faqEntry => ({
    label: faqEntry.q,
    content: faqEntry.a,
  })),
);
</script>

<template>
  <UPage v-if="article">
    <UPageBody class="mx-auto mt-4 max-w-6xl px-2 pb-10 sm:mt-8 sm:px-6 lg:px-8">
      <div class="grid gap-8 lg:grid-cols-[minmax(0,44rem)_15rem] lg:items-start lg:justify-between">
        <article class="min-w-0">
          <header>
            <NuxtLink
              :to="{ name: 'blog' }"
              class="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-highlighted"
            >
              <UIcon
                name="i-lucide-arrow-left"
                class="size-4"
              />

              Blog
            </NuxtLink>

            <UBadge
              v-if="article.draft"
              color="warning"
              variant="subtle"
              size="sm"
              class="ml-3"
            >
              Rascunho
            </UBadge>

            <h1 class="mt-3 heading-page">
              {{ article.title }}
            </h1>

            <p
              v-if="article.description"
              class="mt-3 text-base leading-7 text-muted sm:text-lg"
            >
              {{ article.description }}
            </p>

            <p class="mt-4 text-xs text-dimmed">
              {{ BLOG_AUTHOR.name }} · {{ BLOG_AUTHOR.role }} · Atualizado em {{ formatDate(article.updatedAt) }}
            </p>
          </header>

          <!-- На телефоне оглавление сворачивается, с lg оно в правой колонке -->
          <UCollapsible
            v-if="tocLinks.length"
            class="mt-6 border-y border-neutral-100 lg:hidden"
          >
            <button
              type="button"
              class="group flex w-full items-center justify-between gap-3 py-3 text-sm font-medium text-highlighted"
            >
              Neste artigo

              <UIcon
                name="i-lucide-chevron-down"
                class="size-4 text-dimmed transition group-data-[state=open]:rotate-180"
              />
            </button>

            <template #content>
              <BlogToc
                :links="tocLinks"
                class="pb-4"
              />
            </template>
          </UCollapsible>

          <ContentRenderer
            :value="article"
            class="mt-6"
          />

          <section
            v-if="faqAccordionItems.length"
            class="mt-12"
          >
            <h2 class="heading-section">
              Perguntas frequentes
            </h2>

            <UAccordion
              :items="faqAccordionItems"
              class="mt-3"
            />
          </section>

          <section
            v-if="categoryLinks.length"
            class="mt-10"
          >
            <h2 class="heading-block">
              Ver na loja
            </h2>

            <div class="mt-3 flex flex-wrap gap-2">
              <UButton
                v-for="categoryLink in categoryLinks"
                :key="categoryLink.to"
                :to="categoryLink.to"
                variant="outline"
                size="sm"
                trailingIcon="i-lucide-arrow-right"
              >
                {{ categoryLink.label }}
              </UButton>
            </div>
          </section>
        </article>

        <aside
          v-if="tocLinks.length"
          class="sticky top-(--app-header-offset) hidden max-h-[calc(100vh-var(--app-header-offset))] overflow-y-auto pb-6 pt-8 lg:-mt-8 lg:block"
        >
          <p class="heading-block">
            Neste artigo
          </p>

          <BlogToc
            :links="tocLinks"
            class="mt-3"
          />
        </aside>
      </div>

      <section
        v-if="relatedArticles?.length"
        class="mt-14 border-t border-neutral-100 pt-8"
      >
        <h2 class="heading-section">
          Artigos relacionados
        </h2>

        <div class="mt-5 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          <BlogArticleCard
            v-for="relatedArticle in relatedArticles"
            :key="relatedArticle.path"
            :article="relatedArticle"
          />
        </div>
      </section>
    </UPageBody>
  </UPage>
</template>
