<script setup>
import { computed } from 'vue'

import { PASS_GRADE } from '../constants'
import { students } from '../data/students'
import { studentStatus } from '../utils/students'

const average = computed(() => {
  if (students.length === 0) return 0
  const sum = students.reduce((acc, student) => acc + Number(student.grade), 0)
  return Math.round(sum / students.length)
})

const passedCount = computed(
  () => students.filter((student) => Number(student.grade) >= PASS_GRADE).length
)

function initial(name) {
  return name.trim().charAt(0).toUpperCase()
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <div class="row items-center q-mb-md">
        <div>
          <h1 class="text-h5 q-mt-none q-mb-xs">Главная</h1>
          <div class="text-subtitle2 text-grey-7">
            Учебный проект «Студенты»: список, карточка и навигация Vue Router
          </div>
        </div>

        <q-space />

        <q-btn
          class="to-students"
          color="primary"
          icon="table_view"
          label="Все студенты"
          :to="{ name: 'students' }"
        />
      </div>

      <div class="row q-col-gutter-md q-mb-lg">
        <div class="col-12 col-sm-4">
          <q-card flat bordered class="stat-card">
            <q-card-section>
              <div class="text-caption text-grey-7">Студентов в списке</div>
              <div class="stat-value">{{ students.length }}</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-4">
          <q-card flat bordered class="stat-card">
            <q-card-section>
              <div class="text-caption text-grey-7">Средний балл</div>
              <div class="stat-value">{{ average }}</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-4">
          <q-card flat bordered class="stat-card">
            <q-card-section>
              <div class="text-caption text-grey-7">Сдали (порог {{ PASS_GRADE }})</div>
              <div class="stat-value">
                {{ passedCount }}
                <span class="text-subtitle1 text-grey-6">из {{ students.length }}</span>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-card flat bordered>
        <q-card-section class="q-pb-none">
          <div class="text-subtitle1 text-weight-medium">Перейти к студенту</div>
          <div class="text-caption text-grey-7 q-mt-xs">
            Каждый пункт — ссылка на именованный маршрут
            <code>student</code> с параметром <code>id</code>.
          </div>
        </q-card-section>

        <q-list separator>
          <q-item
            v-for="student in students"
            :key="student.id"
            clickable
            v-ripple
            :to="{ name: 'student', params: { id: student.id } }"
          >
            <q-item-section avatar>
              <q-avatar color="primary" text-color="white" size="36px">
                {{ initial(student.name) }}
              </q-avatar>
            </q-item-section>

            <q-item-section>
              <q-item-label>{{ student.name }}</q-item-label>
              <q-item-label caption>{{ student.group }}</q-item-label>
            </q-item-section>

            <q-item-section side>
              <div class="row items-center q-gutter-sm">
                <q-badge
                  :color="Number(student.grade) >= PASS_GRADE ? 'positive' : 'negative'"
                  :label="student.grade"
                />
                <q-chip
                  dense
                  square
                  :color="Number(student.grade) >= PASS_GRADE ? 'green-1' : 'red-1'"
                  :text-color="Number(student.grade) >= PASS_GRADE ? 'positive' : 'negative'"
                  :label="studentStatus(student.grade)"
                />
                <q-icon name="chevron_right" color="grey-6" />
              </div>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card>

      <div class="row q-gutter-sm q-mt-md">
        <q-btn
          outline
          color="primary"
          icon="info"
          label="О курсе"
          :to="{ name: 'about' }"
        />
        <q-btn
          flat
          color="grey-8"
          icon="link_off"
          label="Проверить страницу 404"
          to="/no-such-page"
        />
      </div>
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 1080px;
  margin: 0 auto;
}

.stat-card {
  border-radius: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  line-height: 1.3;
}
</style>
