import { defineConfig } from '#q-app'

export default defineConfig(({ dev }) => {
  const publicPath =
    process.env.PUBLIC_PATH || (dev ? '/' : '/web-programming-workshop/')
  const apiUrl = process.env.API_URL || 'http://localhost:3000'

  return {
    boot: [],

    css: ['app.scss'],

    extras: ['roboto-font', 'material-icons'],

    build: {
      // GitHub Pages не умеет SPA fallback, поэтому история только hash.
      vueRouterMode: 'hash',

      // Для публикации в подпапке /web-programming-workshop/.
      // Можно переопределить: PUBLIC_PATH=/ npm run build.
      publicPath,

      defineEnv: {
        // В @quasar/app-vite 3 это современный аналог build.env из методички:
        // превращает import.meta.env.API_URL в строку на этапе сборки.
        API_URL: apiUrl,
      },
    },

    devServer: {
      open: true,
    },

    framework: {
      lang: 'ru',

      config: {},

      plugins: ['Notify', 'Dialog'],
    },

    animations: [],
  }
})
