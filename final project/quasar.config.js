import { defineConfig } from '#q-app'

export default defineConfig(() => {
  return {
    boot: ['theme'],

    css: ['app.scss'],

    extras: ['roboto-font', 'material-icons'],

    build: {
      vueRouterMode: 'hash',
    },

    devServer: {
      open: true,
    },

    framework: {
      lang: 'ru',

      config: {},

      plugins: ['Notify', 'Dialog', 'Dark'],
    },

    animations: [],
  }
})
