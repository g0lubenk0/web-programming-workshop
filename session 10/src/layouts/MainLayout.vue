<script setup>
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'

import ThemeSwitcher from '../components/ThemeSwitcher.vue'
import { useAuthStore } from '../stores/auth'
import { useStudentsStore } from '../stores/students'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()

const auth = useAuthStore()

const store = useStudentsStore()
const { students } = storeToRefs(store)

onMounted(() => store.loadStudents())

const leftDrawerOpen = ref(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

const section = computed(() =>
  route.name === 'student' ? 'students' : String(route.name ?? '')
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
      { title: 'Главная', icon: 'home', to: '/', exact: true, section: 'home' },
      {
        title: 'Студенты',
        icon: 'people',
        to: '/students',
        section: 'students',
      },
      { title: 'О курсе', icon: 'info', to: '/about', section: 'about' },
    ],
  },
]

function onLogout() {
  auth.logout()
  leftDrawerOpen.value = false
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
        <q-toolbar-title class="app-title">
          {{ $q.screen.xs ? 'Студенты' : 'Управление студентами' }}
        </q-toolbar-title>

        <q-tabs v-model="activeTab" align="left" class="gt-sm" no-caps>
          <q-tab name="home" label="Главная" />
          <q-tab name="students" label="Студенты" />
          <q-tab name="about" label="О курсе" />
        </q-tabs>

        <q-space />

        <q-chip
          dense
          square
          color="white"
          text-color="primary"
          icon="cloud"
          label="REST API"
          class="gt-sm q-mr-sm"
        />
        <q-chip
          v-if="auth.isAuthenticated"
          dense
          square
          color="white"
          text-color="primary"
          icon="person"
          :label="auth.displayName"
          class="user-chip gt-xs q-mr-sm"
        />
        <q-btn
          v-if="auth.isAuthenticated"
          class="logout-btn q-mr-sm"
          flat
          dense
          no-caps
          icon="logout"
          :label="$q.screen.gt.xs ? 'Выйти' : undefined"
          aria-label="Выйти из системы"
          @click="onLogout"
        />
        <ThemeSwitcher />
        <div class="text-caption gt-md q-ml-sm">Quasar v{{ $q.version }}</div>
      </q-toolbar>

      <q-linear-progress
        v-if="store.busy"
        class="busy-line"
        indeterminate
        color="amber"
      />
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      :width="260"
      :breakpoint="1279"
    >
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
            active-class="nav-link--active"
          >
            <q-item-section avatar>
              <q-icon :name="link.icon" />
            </q-item-section>
            <q-item-section>{{ link.title }}</q-item-section>
            <q-item-section v-if="link.section === 'students' && store.loaded" side>

              <q-badge color="primary" :label="students.length" />
            </q-item-section>
          </q-item>
        </template>
      </q-list>

      <q-separator class="q-my-sm" />

      <q-list>
        <q-item-label header>Учётная запись</q-item-label>

        <q-item v-if="auth.isAuthenticated">
          <q-item-section avatar>
            <q-avatar color="primary" text-color="white" size="36px">
              {{ auth.displayName.charAt(0) }}
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ auth.displayName }}</q-item-label>
            <q-item-label caption class="text-muted">
              {{ auth.user?.username }}
            </q-item-label>
          </q-item-section>
        </q-item>

        <q-item
          v-if="auth.isAuthenticated"
          clickable
          v-ripple
          aria-label="Выйти из системы"
          @click="onLogout"
        >
          <q-item-section avatar>
            <q-icon name="logout" />
          </q-item-section>
          <q-item-section>Выйти</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>

      <q-banner
        v-if="store.error"
        class="bg-negative text-white layout-error"
      >
        <template #avatar>
          <q-icon name="cloud_off" />
        </template>
        {{ store.error }}
        <template #action>
          <q-btn
            flat
            color="white"
            label="Обновить данные"
            :disable="store.busy"
            @click="store.loadStudents()"
          />
        </template>
      </q-banner>

      <router-view />
    </q-page-container>

    <q-footer bordered class="app-footer">
      <q-toolbar class="footer-toolbar">
        <div class="text-caption route-summary">
          Текущий маршрут:
          <code class="route-path">{{ route.path }}</code>
          <span v-if="route.name" class="route-name gt-xs q-ml-sm">
            · имя: <code>{{ route.name }}</code>
          </span>
        </div>
        <q-space />
        <div class="text-caption gt-xs footer-lesson">
          Занятие 10 · Дизайн и адаптивность
        </div>
      </q-toolbar>
    </q-footer>
  </q-layout>
</template>

<style scoped>
.app-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.footer-toolbar {
  min-height: 48px;
  gap: 8px;
}

.route-summary {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.footer-lesson {
  flex-shrink: 0;
}

.busy-line {
  height: 3px;
}
</style>
