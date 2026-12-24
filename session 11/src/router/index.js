import { defineRouter } from '#q-app'
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
} from 'vue-router'

import { useAuthStore } from '../stores/auth'
import routes from './routes.js'

export default defineRouter(({ store }) => {
  // SPA всегда использует hash-историю: на GitHub Pages нет SPA fallback,
  // зато маршрут после # полностью обрабатывается на клиенте.
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
  })

  Router.beforeEach((to) => {
    const auth = useAuthStore(store)

    if (to.meta.requiresAuth && !auth.isAuthenticated) {
      return {
        name: 'login',
        query: { redirect: to.fullPath },
      }
    }

    if (to.meta.guestOnly && auth.isAuthenticated) {
      return { name: 'home' }
    }

    return true
  })

  Router.afterEach((to) => {
    const pageTitle = to.meta?.title
    document.title = pageTitle
      ? `${pageTitle} — Управление студентами`
      : 'Управление студентами'
  })

  return Router
})
