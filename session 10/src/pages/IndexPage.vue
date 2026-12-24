<script setup>
import { storeToRefs } from 'pinia'

import { PASS_GRADE } from '../constants'
import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
const {
  students,
  total,
  average,
  passedCount,
  failedCount,
  bestStudent,
  loading,
  loaded,
} = storeToRefs(store)

function initial(name) {
  return String(name).trim().charAt(0).toUpperCase()
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <div class="row items-start q-col-gutter-sm q-mb-md">
        <div class="col-12 col-sm">
          <h1 class="text-h5 q-mt-none q-mb-xs">Главная</h1>
          <div class="text-subtitle2 text-muted">
            Сводка по студентам: данные приходят с учебного REST API
          </div>
        </div>

        <div class="col-12 col-sm-auto">
          <q-btn
            class="to-students"
            color="primary"
            icon="table_view"
            label="Все студенты"
            no-caps
            :to="{ name: 'students' }"
          />
        </div>
      </div>

      <q-spinner v-if="loading" color="primary" size="40px" />

      <div v-else-if="!loaded" class="not-loaded text-muted">
        <q-icon name="cloud_off" size="20px" class="q-mr-sm" />
        Данные ещё не загружены. Проверьте, запущен ли JSON Server,
        и нажмите «Обновить данные» в баннере выше.
      </div>

      <template v-else>
        <div class="row q-col-gutter-md q-mb-lg">
        <div class="col-6 col-md-3">
          <q-card flat bordered class="stat-card">
            <q-card-section>
              <div class="text-caption text-muted">Всего студентов</div>
              <div class="stat-value">{{ total }}</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-6 col-md-3">
          <q-card flat bordered class="stat-card">
            <q-card-section>
              <div class="text-caption text-muted">Средний балл</div>
              <div class="stat-value">{{ average }}</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-6 col-md-3">
          <q-card flat bordered class="stat-card">
            <q-card-section>
              <div class="text-caption text-muted">
                Сдали (порог {{ PASS_GRADE }})
              </div>
              <div class="stat-value">
                {{ passedCount }}
                <span class="text-subtitle1 text-muted">из {{ total }}</span>
              </div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-6 col-md-3">
          <q-card flat bordered class="stat-card">
            <q-card-section>
              <div class="text-caption text-muted">Не сдали</div>
              <div
                class="stat-value"
                :class="failedCount > 0 ? 'text-negative' : 'text-positive'"
              >
                {{ failedCount }}
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <div class="row q-col-gutter-md q-mb-lg">
        <div class="col-12 col-md-6">
          <q-card flat bordered class="best-card">
            <q-card-section>
              <div class="text-caption text-muted">Лучший студент</div>

              <div v-if="bestStudent" class="best-student q-mt-xs">
                <div class="text-h6 best-name">{{ bestStudent.name }}</div>
                <q-badge
                  class="best-grade q-ml-sm"
                  color="green-8"
                  text-color="white"
                  :label="`${bestStudent.grade} баллов`"
                />
              </div>

              <div v-else class="text-body2 text-muted q-mt-sm">
                Пока нет студентов — добавьте первого в таблице.
              </div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-md-6">
          <q-card flat bordered class="store-card">
            <q-card-section>
              <div class="text-subtitle1 text-weight-medium">
                Один источник истины
              </div>
              <p class="text-body2 q-mb-sm">
                Главная, таблица и карточка читают <code>students</code> из
                Pinia. Изменение на любой странице сразу видно на остальных,
                а источник истины — сервер: после F5 список снова приходит
                из <code>db.json</code>.
              </p>
              <div class="row q-gutter-xs">
                <q-chip dense square outline color="primary">
                  state: students
                </q-chip>
                <q-chip dense square outline color="positive">
                  getters
                </q-chip>
                <q-chip dense square outline color="warning">
                  async actions
                </q-chip>
                <q-chip dense square outline color="primary">
                  axios
                </q-chip>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-card flat bordered>
        <q-card-section class="row items-center q-pb-none">
          <div>
            <div class="text-subtitle1 text-weight-medium">Студенты</div>
            <div class="text-caption text-muted">
              Каждый пункт ведёт на карточку с параметром <code>:id</code>
            </div>
          </div>
          <q-space />
          <q-btn
            flat
            color="primary"
            icon-right="arrow_forward"
            label="Открыть таблицу"
            no-caps
            :to="{ name: 'students' }"
          />
        </q-card-section>

        <q-list v-if="students.length" separator class="quick-list">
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
              <q-item-label caption class="gt-xs">
                Нажмите, чтобы открыть карточку
              </q-item-label>
            </q-item-section>

            <q-item-section side>
              <div class="row items-center q-gutter-sm">
                <q-badge
                  :color="
                    Number(student.grade) >= PASS_GRADE
                      ? 'green-8'
                      : 'red-8'
                  "
                  text-color="white"
                  :label="student.grade"
                />
                <q-chip
                  class="gt-xs"
                  dense
                  square
                  :color="
                    Number(student.grade) >= PASS_GRADE
                      ? 'green-8'
                      : 'red-8'
                  "
                  text-color="white"
                  :label="
                    Number(student.grade) >= PASS_GRADE ? 'Сдал' : 'Не сдал'
                  "
                />
                <q-icon name="chevron_right" class="text-muted" />
              </div>
            </q-item-section>
          </q-item>
        </q-list>

        <q-card-section v-else class="empty-state text-muted">
          Список пуст. Откройте таблицу и добавьте первого студента.
        </q-card-section>
      </q-card>
      </template>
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
  height: 100%;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  line-height: 1.3;
}

.best-card,
.store-card {
  border-radius: 8px;
  height: 100%;
}

.best-student {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

.best-name {
  font-weight: 600;
}

.empty-state {
  padding: 24px;
}

.not-loaded {
  padding: 24px 0;
}
</style>
