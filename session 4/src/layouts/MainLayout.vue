<script setup>
import { ref } from 'vue'

const leftDrawerOpen = ref(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

const menu = [
  {
    title: 'Меню',
    links: [
      { title: 'Студенты', icon: 'school', to: '/' },
      { title: 'О проекте', icon: 'info', to: '/about' },
    ],
  },
  {
    title: 'Упражнения',
    links: [
      { title: 'Контакты', icon: 'contact_mail', to: '/contacts' },
      { title: 'Профиль', icon: 'person', to: '/profile' },
      { title: 'Регистрация', icon: 'person_add', to: '/register' },
      { title: 'Курсы', icon: 'menu_book', to: '/courses' },
    ],
  },
]
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Меню"
          @click="toggleLeftDrawer"
        />
        <q-toolbar-title>Student Management</q-toolbar-title>
        <div>Quasar v{{ $q.version }}</div>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <template v-for="group in menu" :key="group.title">
          <q-item-label header>{{ group.title }}</q-item-label>

          <q-item
            v-for="link in group.links"
            :key="link.to"
            :to="link.to"
            exact
            clickable
          >
            <q-item-section avatar>
              <q-icon :name="link.icon" />
            </q-item-section>
            <q-item-section>{{ link.title }}</q-item-section>
          </q-item>
        </template>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
