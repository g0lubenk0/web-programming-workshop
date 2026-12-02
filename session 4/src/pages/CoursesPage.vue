<script setup>
import { computed } from 'vue'

const courses = [
  { id: 1, title: 'Vue с нуля', category: 'Разработка', icon: 'code' },
  { id: 2, title: 'Quasar и Material Design', category: 'Разработка', icon: 'widgets' },
  { id: 3, title: 'Основы UX', category: 'Дизайн', icon: 'design_services' },
  { id: 4, title: 'Иконки и типографика', category: 'Дизайн', icon: 'palette' },
  { id: 5, title: 'Данные в таблицах', category: 'Данные', icon: 'table_chart' },
  { id: 6, title: 'Запросы к серверу', category: 'Данные', icon: 'cloud' },
]

const total = computed(() => courses.length)

const categoryColors = {
  Разработка: 'primary',
  Дизайн: 'accent',
  Данные: 'secondary',
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-xs">Курсы</h1>
      <div class="count text-subtitle2 text-grey-7 q-mb-md">
        Всего курсов: {{ total }}
      </div>

      <div class="row q-col-gutter-md">
        <div
          v-for="course in courses"
          :key="course.id"
          class="col-12 col-sm-6 col-md-4"
        >
          <q-card flat bordered class="course full-height">
            <q-card-section>
              <q-icon :name="course.icon" size="md" color="primary" />

              <div class="text-h6 q-mt-sm">{{ course.title }}</div>

              <q-badge
                class="q-mt-sm"
                :color="categoryColors[course.category]"
                :label="course.category"
              />
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 960px;
  margin: 0 auto;
}
</style>
