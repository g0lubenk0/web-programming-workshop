<script setup>
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'

import { useAuthStore } from '../stores/auth'
import { useStudentsStore } from '../stores/students'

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
        <q-toolbar-title>Управление студентами</q-toolbar-title>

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
          class="gt-xs q-mr-sm"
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
          label="Выйти"
          @click="onLogout"
        />
        <div class="text-caption gt-xs">Quasar v{{ $q.version }}</div>
      </q-toolbar>

      <q-linear-progress
        v-if="store.busy"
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
            <q-item-label caption>{{ auth.user?.username }}</q-item-label>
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

      <q-banner v-if="store.error" class="bg-red-1 text-negative layout-error">
        <template #avatar>
          <q-icon name="cloud_off" />
        </template>
        {{ store.error }}
        <template #action>
          <q-btn
            flat
            label="Обновить данные"
            :disable="store.busy"
            @click="store.loadStudents()"
          />
        </template>
      </q-banner>

      <router-view />
    </q-page-container>

    <q-footer bordered class="bg-grey-2 text-grey-8">
      <q-toolbar>
        <div class="text-caption">
          Текущий маршрут:
          <code class="route-path">{{ route.path }}</code>
          <span v-if="route.name" class="q-ml-sm">
            · имя: <code>{{ route.name }}</code>
          </span>
        </div>
        <q-space />
        <div class="text-caption gt-xs">Занятие 9 · Формы и защита</div>
      </q-toolbar>
    </q-footer>
  </q-layout>
</template>

<style scoped>
.route-path {
  background: #e0e0e0;
  border-radius: 3px;
  padding: 1px 5px;
}

.busy-line {
  height: 3px;
}
</style>
