<script setup>
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'

import { useTheme } from '../composables/useTheme'
import { useAuthStore } from '../stores/auth'
import { useBooksStore } from '../stores/books'

const $q = useQuasar()

const route = useRoute()
const router = useRouter()

const auth = useAuthStore()

const store = useBooksStore()
const { books, loaded, busy, error } = storeToRefs(store)

const { themeIcon, themeLabel, toggle: toggleTheme } = useTheme()

onMounted(() => store.loadBooks())

const leftDrawerOpen = ref(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

const section = computed(() =>
  route.name === 'book' ? 'catalog' : String(route.name ?? '')
)

const activeTab = computed({
  get: () => section.value,
  set: (name) => {
    if (route.name !== name) router.push({ name })
  },
})

const menu = [
  {
    title: 'Навигация',
    links: [
      { title: 'Главная', icon: 'dashboard', to: '/', exact: true, section: 'home' },
      {
        title: 'Каталог книг',
        icon: 'menu_book',
        to: '/catalog',
        section: 'catalog',
      },
      { title: 'О проекте', icon: 'info', to: '/about', section: 'about' },
    ],
  },
]

function logout() {
  auth.logout()
  leftDrawerOpen.value = false
  $q.notify({ type: 'info', message: 'Вы вышли из системы', timeout: 1500 })

  router.push({ name: 'login' })
}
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
        <q-toolbar-title class="app-title">Библиотека книг</q-toolbar-title>

        <q-tabs v-model="activeTab" align="left" class="gt-sm" no-caps>
          <q-tab name="home" label="Главная" />
          <q-tab name="catalog" label="Каталог" />
          <q-tab name="about" label="О проекте" />
        </q-tabs>

        <q-chip
          dense
          square
          color="white"
          text-color="primary"
          icon="cloud"
          label="REST API"
          class="gt-xs q-mr-sm"
        />

        <q-btn
          class="theme-btn"
          flat
          round
          dense
          :icon="themeIcon"
          :aria-label="themeLabel"
          @click="toggleTheme"
        >
          <q-tooltip>{{ themeLabel }}</q-tooltip>
        </q-btn>

        <q-btn
          class="logout-btn"
          flat
          round
          dense
          icon="logout"
          aria-label="Выйти"
          @click="logout"
        >
          <q-tooltip>Выйти</q-tooltip>
        </q-btn>
      </q-toolbar>

      <q-linear-progress
        v-if="busy"
        class="busy-line"
        indeterminate
        color="amber"
      />
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <template v-for="group in menu" :key="group.title">
          <q-item-label header>{{ group.title }}</q-item-label>

          <q-item
            v-for="link in group.links"
            :key="link.to"
            :to="link.to"
            :exact="link.exact"
            :active="link.section === section"
            clickable
            v-ripple
            active-class="bg-blue-1 text-primary"
          >
            <q-item-section avatar>
              <q-icon :name="link.icon" />
            </q-item-section>
            <q-item-section>{{ link.title }}</q-item-section>
            <q-item-section
              v-if="link.section === 'catalog' && loaded"
              side
            >

              <q-badge color="primary" :label="books.length" />
            </q-item-section>
          </q-item>
        </template>
      </q-list>

      <q-separator class="q-my-sm" />

      <q-list>
        <q-item-label header>Учётная запись</q-item-label>

        <q-item>
          <q-item-section avatar>
            <q-avatar color="primary" text-color="white" size="36px">
              {{ auth.displayName.charAt(0) }}
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ auth.displayName }}</q-item-label>
            <q-item-label caption>
              {{ auth.role }} · {{ auth.loginName }}
            </q-item-label>
          </q-item-section>
        </q-item>

        <q-item
          class="logout-item"
          clickable
          v-ripple
          aria-label="Выйти из системы"
          @click="logout"
        >
          <q-item-section avatar>
            <q-icon name="logout" />
          </q-item-section>
          <q-item-section>Выйти</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>

      <q-banner v-if="error" class="bg-red-1 text-negative layout-error">
        <template #avatar>
          <q-icon name="cloud_off" />
        </template>
        {{ error }}
        <template #action>
          <q-btn
            flat
            label="Обновить данные"
            no-caps
            :disable="busy"
            @click="store.loadBooks()"
          />
        </template>
      </q-banner>

      <router-view />
    </q-page-container>

    <q-footer
      bordered
      :class="$q.dark.isActive ? 'bg-grey-9 text-grey-3' : 'bg-grey-2 text-grey-8'"
    >
      <q-toolbar>
        <div class="text-caption">
          Текущий маршрут:
          <code class="route-path">{{ route.path }}</code>
          <span v-if="route.name" class="q-ml-sm">
            · имя: <code>{{ route.name }}</code>
          </span>
        </div>
        <q-space />
        <div class="text-caption gt-xs">Итоговый проект · Библиотека книг</div>
      </q-toolbar>
    </q-footer>
  </q-layout>
</template>

<style scoped>
.app-title {
  font-weight: 500;
}

.route-path {
  background: rgba(128, 128, 128, 0.25);
  border-radius: 3px;
  padding: 1px 5px;
}

.busy-line {
  height: 3px;
}
</style>
