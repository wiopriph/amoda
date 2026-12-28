export default defineAppConfig({
  ui: {
    colors: {
      primary: 'neutral',
      neutral: 'neutral',
    },

    // Акцент тоже чёрный (--ui-primary в main.css); color="primary" помечает главное действие экрана
    button: {
      defaultVariants: {
        color: 'neutral',
      },
    },

    // Заголовки из компонентов Nuxt UI следуют той же шкале, что и утилиты heading-*
    empty: {
      slots: {
        title: 'font-normal tracking-wide',
      },
    },

    // scroll-mt: у шапки сайта есть промо-полоса и строка категорий, штатного отступа Nuxt UI под неё не хватает
    prose: {
      h2: { slots: { base: 'font-display font-normal tracking-tight scroll-mt-[calc(var(--app-header-offset)+1.5rem)] lg:scroll-mt-[calc(var(--app-header-offset)+1.5rem)]' } },
      h3: { slots: { base: 'font-medium scroll-mt-[calc(var(--app-header-offset)+1.5rem)] lg:scroll-mt-[calc(var(--app-header-offset)+1.5rem)]' } },
    },

    container: {
      base: 'w-full max-w-(--ui-container) mx-auto px-2 sm:px-4 lg:px-6',
    },
  },
});
