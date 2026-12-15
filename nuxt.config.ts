// Карточка для шаринга по умолчанию (главная и страницы без своей); делается scripts/og-cards.mjs
const image = 'https://amoda.ao/og-home.jpg';

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  site: {
    url: 'https://amoda.ao',
    name: 'Amoda',
  },

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      htmlAttrs: {
        lang: 'pt-AO',
      },

      link: [
        { rel: 'preconnect', href: 'https://yrdnlswgptdachbcoyri.supabase.co', crossorigin: '' },

        { rel: 'icon', type: 'image/x-icon', href: '/favicon-new.ico' },

        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/favicon-48x48.png' },
        { rel: 'icon', type: 'image/png', sizes: '64x64', href: '/favicon-64x64.png' },
        { rel: 'icon', type: 'image/png', sizes: '128x128', href: '/favicon-128x128.png' },
        { rel: 'icon', type: 'image/png', sizes: '256x256', href: '/favicon-256x256.png' },
        { rel: 'icon', type: 'image/png', sizes: '512x512', href: '/favicon-512x512.png' },

        { rel: 'apple-touch-icon', sizes: '57x57', href: '/apple-touch-icon-57x57.png' },
        { rel: 'apple-touch-icon', sizes: '114x114', href: '/apple-touch-icon-114x114.png' },
        { rel: 'apple-touch-icon', sizes: '120x120', href: '/apple-touch-icon-120x120.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
      ],

      meta: [
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Amoda' },
        { property: 'og:locale', content: 'pt_AO' },
        { property: 'og:image', content: image },
        { property: 'og:image:secure_url', content: image },
        { property: 'og:image:alt', content: 'Amoda - moda feminina em Luanda' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: image },
        { name: 'twitter:image:alt', content: 'Amoda - moda feminina em Luanda' },
        { name: 'application-name', content: 'Amoda' },
        { name: 'apple-mobile-web-app-title', content: 'Amoda' },
        { name: 'theme-color', content: '#fafafa' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
    },
  },

  devtools: {
    enabled: process.env.NODE_ENV !== 'production',
  },

  // Блог: локально и на node Content работает со встроенным node:sqlite (без better-sqlite3);
  // при сборке под Cloudflare модуль сам переключает базу на D1 с биндингом DB
  content: {
    experimental: {
      nativeSqlite: true,
    },
  },

  // Без IPX: ресайз происходит в браузере админки при загрузке (sharp не живет на Workers),
  // NuxtImg остается обычным <img>
  image: {
    provider: 'none',
  },

  features: {
    inlineStyles: true,
  },

  modules: [
    '@nuxt/content',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxtjs/supabase',
    '@nuxtjs/sitemap',
  ],

  components: [
    {
      path: '~/components/content',
      global: true,
      pathPrefix: false,
    },
    '~/components',
  ],

  sourcemap: {
    server: false,
    client: false,
  },

  nitro: {
    preset: 'cloudflare_module',

    routeRules: {
      '/**': {
        headers: {
          'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'SAMEORIGIN',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        },
      },
    },
  },

  runtimeConfig: {
    moyskladToken: process.env.MOYSKLAD_TOKEN,
    // Опционально: секрет для запуска синка планировщиком (заголовок x-sync-token)
    moyskladSyncToken: process.env.MOYSKLAD_SYNC_TOKEN,
    extensionToken: process.env.EXTENSION_TOKEN,

    // Send SMS Hook Supabase → наш /api/auth/send-sms → SMS-провайдер (см. docs/account-plan.md)
    smsHookSecret: process.env.SUPABASE_SMS_HOOK_SECRET,
    sms: {
      provider: process.env.SMS_PROVIDER || 'castbrick',
      senderId: process.env.SMS_SENDER_ID || 'amoda',
      infobipBaseUrl: process.env.INFOBIP_BASE_URL,
      infobipApiKey: process.env.INFOBIP_API_KEY,
      castbrickApiKey: process.env.CASTBRICK_API_KEY,
      ziettApiKey: process.env.ZIETT_API_KEY,
      ziettRemitterId: process.env.ZIETT_REMITTER_ID,
    },
    supabase: {
      secretKey: process.env.NUXT_SUPABASE_SECRET_KEY,
    },
    public: {
      // Cloudflare Turnstile на форме «enviar código»; пусто — без капчи
      turnstileSiteKey: '',

      gtmId: '',
      gtmEnabled: false,

      clarityId: '',

      supabase: {
        url: process.env.SUPABASE_URL,
        key: process.env.SUPABASE_KEY,
      },
    },
  },

  sitemap: {
    cacheMaxAgeSeconds: 86400,
    exclude: [
      '/admin/**',
      '/auth',
      '/entrar',
      '/cart',
      '/checkout',
      '/order/**',
      '/conta/**',
      '/favorites',
    ],
    sitemapName: 'sitemap.xml',

    sitemaps: {
      pages: {
        includeAppSources: true,
        include: [
          '/',
          '/products',
          '/delivery',
          '/pickup-points',
          '/return-policy',
          '/privacy-policy',
          '/terms-of-use',
          '/contacts',
          '/blog',
        ],
      },

      blog: {
        includeAppSources: false,
        sources: ['/sitemap/blog'],
      },

      categories: {
        includeAppSources: false,
        sources: ['/sitemap/categories'],
      },

      products: {
        includeAppSources: false,
        sources: ['/sitemap/products'],
      },
    },

    xsl: false,
  },

  supabase: {
    redirect: false,
  },

  ui: {
    colorMode: false,

    theme: {
      // secondary нигде не используется: без него Tailwind не генерирует его варианты
      colors: ['primary', 'success', 'info', 'warning', 'error'],
    },

    experimental: {
      // CSS только для компонентов, которые есть в коде (иначе в HTML инлайнится ~260 КБ стилей
      // всех компонентов Nuxt UI, включая editor, chart, dashboard)
      componentDetection: true,
    },
  },

  vite: {
    optimizeDeps: {
      include: [
        '@vue/devtools-core',
        '@vue/devtools-kit',
      ],
    },
  },
});
