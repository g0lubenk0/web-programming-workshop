<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { students } from '../data/students'

const route = useRoute()
const router = useRouter()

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
        badge: students.length,
      },
      { title: 'О курсе', icon: 'info', to: '/about', section: 'about' },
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
        <q-toolbar-title>Управление студентами</q-toolbar-title>

        <q-tabs v-model="activeTab" align="left" class="gt-sm" no-caps>
          <q-tab name="home" label="Главная" />
          <q-tab name="students" label="Студенты" />
          <q-tab name="about" label="О курсе" />
        </q-tabs>

        <q-space />

        <div class="text-caption gt-xs">Vue Router · Quasar v{{ $q.version }}</div>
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
            <q-item-section v-if="link.badge" side>
              <q-badge color="primary" :label="link.badge" />
            </q-item-section>
          </q-item>
        </template>
      </q-list>
    </q-drawer>

    <q-page-container>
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
        <div class="text-caption gt-xs">Занятие 6 · Vue Router</div>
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
</style>
