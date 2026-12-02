const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('@/pages/StudentsPage.vue') },
      {
        path: 'exercise-1',
        component: () => import('@/pages/Exercise1Page.vue'),
      },
      {
        path: 'exercise-2',
        component: () => import('@/pages/Exercise2Page.vue'),
      },
      { path: 'books', component: () => import('@/pages/BooksPage.vue') },
    ],
  },

  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
  },
]

export default routes
