const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/LoginPage.vue'),
    meta: { title: 'Вход', guestOnly: true },
  },

  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('@/pages/IndexPage.vue'),
        meta: { title: 'Главная', requiresAuth: true },
      },
      {
        path: 'students',
        name: 'students',
        component: () => import('@/pages/StudentsPage.vue'),
        meta: { title: 'Студенты', requiresAuth: true },
      },
      {
        path: 'students/:id',
        name: 'student',
        component: () => import('@/pages/StudentPage.vue'),
        meta: { title: 'Студент', requiresAuth: true },
      },
      {
        path: 'about',
        name: 'about',
        component: () => import('@/pages/AboutPage.vue'),
        meta: { title: 'О курсе', requiresAuth: true },
      },
    ],
  },

  {
    path: '/:catchAll(.*)*',
    name: 'not-found',
    component: () => import('@/pages/ErrorNotFound.vue'),
    meta: { title: 'Страница не найдена' },
  },
]

export default routes
