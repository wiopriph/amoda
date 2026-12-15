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

    prose: {
      h2: { slots: { base: 'font-display font-normal tracking-tight' } },
      h3: { slots: { base: 'font-medium' } },
    },

    container: {
      base: 'w-full max-w-(--ui-container) mx-auto px-2 sm:px-4 lg:px-6',
    },
  },
});
