<script setup>
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'

import {
  ENROLLMENT_STATUSES,
  MAX_GRADE,
  PASS_GRADE,
  RAISE_STEP,
} from '../constants'
import { useStudentsStore } from '../stores/students'

const TABS = [
  { name: 'info', label: 'Информация', icon: 'badge' },
  { name: 'history', label: 'История изменений', icon: 'history' },
]

// Заглушка: на сервере пока нет журнала аудита, поэтому записи статичные.
const HISTORY_ENTRIES = [
  {
    icon: 'person_add',
    color: 'primary',
    title: 'Карточка создана',
    subtitle: '12 сентября 2024, 10:15',
    text: 'Студент добавлен в учебную базу.',
  },
  {
    icon: 'edit_note',
    color: 'warning',
    title: 'Обновлены учебные данные',
    subtitle: '3 октября 2024, 14:40',
    text: 'Изменены группа и дата поступления.',
  },
  {
    icon: 'grade',
    color: 'positive',
    title: 'Повышена оценка',
    subtitle: '18 ноября 2024, 09:05',
    text: 'Оценка увеличена на 5 баллов.',
  },
]

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const store = useStudentsStore()

function normalizeTab(value) {
  const tabName = Array.isArray(value) ? value[0] : value
  return TABS.some((item) => item.name === tabName) ? tabName : 'info'
}

// При переходе по ссылке ?tab=history сразу открываем нужную вкладку.
const tab = ref(normalizeTab(route.query.tab))

watch(
  () => route.query.tab,
  (value) => {
    const nextTab = normalizeTab(value)

    if (nextTab !== tab.value) tab.value = nextTab
  }
)

watch(tab, (value) => {
  if (route.query.tab === value || (!route.query.tab && value === 'info')) {
    return
  }

  // replace, а не push: переключение вкладок не засоряет историю браузера.
  router.replace({ query: { ...route.query, tab: value } })
})

const studentId = computed(() => Number(route.params.id))

const student = computed(
  () => store.students.find((item) => item.id === studentId.value) ?? null
)

const passed = computed(
  () => student.value !== null && Number(student.value.grade) >= PASS_GRADE
)

const enrollment = computed(
  () =>
    ENROLLMENT_STATUSES[student.value?.status] ?? {
      label: 'Не указан',
      color: 'grey',
    }
)

function initial(name) {
  return String(name ?? '').trim().charAt(0).toUpperCase() || '?'
}

async function raiseGrade() {
  if (!student.value) return

  const before = Number(student.value.grade)
  const result = await store.raiseGrade(student.value.id)

  if (result.status === 'not-found') {
    $q.notify({ type: 'negative', message: 'Студент не найден' })
    return
  }

  if (result.status === 'max') {
    $q.notify({ type: 'info', message: 'Оценка уже максимальная' })
    return
  }

  if (result.status === 'error') {
    $q.notify({
      type: 'negative',
      message: store.error || 'Не удалось сохранить оценку',
    })
    return
  }

  $q.notify({
    type: 'positive',
    message: `Оценка повышена: ${before} → ${result.grade}`,
    timeout: 1500,
  })
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <q-btn
        class="back-btn"
        flat
        color="primary"
        icon="arrow_back"
        label="Назад к списку"
        no-caps
        :to="{ name: 'students' }"
      />

      <div v-if="store.loading" class="loading-state">
        <q-spinner color="primary" size="40px" />
      </div>

      <div v-else-if="!store.loaded" class="not-loaded text-muted">
        Данные ещё не загружены. Проверьте, запущен ли JSON Server,
        и повторите загрузку.
      </div>

      <template v-else-if="student">
        <div class="row items-start q-col-gutter-sm q-mt-sm q-mb-md">
          <div class="col-12 col-sm">
            <h1 class="text-h5 q-mt-none q-mb-xs">{{ student.name }}</h1>
            <div class="text-subtitle2 text-muted">
              ID: {{ student.id }} · параметр адреса
              <code>id = {{ route.params.id }}</code>
            </div>
          </div>

          <div class="col-auto">
            <q-chip
              class="status-chip"
              :color="passed ? 'green-8' : 'red-8'"
              text-color="white"
              :label="passed ? 'Сдал' : 'Не сдал'"
            />
          </div>
        </div>

        <q-card flat bordered class="student-card student-tabs-card">
          <q-tabs
            v-model="tab"
            class="student-tabs"
            dense
            no-caps
            inline-label
            align="left"
            active-color="primary"
            indicator-color="primary"
            narrow-indicator
          >
            <q-tab
              v-for="item in TABS"
              :key="item.name"
              :name="item.name"
              :label="item.label"
              :icon="item.icon"
            />
          </q-tabs>

          <q-separator />

          <q-tab-panels
            v-model="tab"
            animated
            class="student-tab-panels"
          >
            <q-tab-panel name="info" class="q-pa-none">
              <q-card-section>
                <div class="row q-col-gutter-lg items-center">
                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-muted">Оценка</div>
                    <div class="grade-line">
                      <span class="grade-value">{{ student.grade }}</span>
                      <span class="text-subtitle1 text-muted">
                        из {{ MAX_GRADE }}
                      </span>
                    </div>
                    <q-linear-progress
                      class="q-mt-sm"
                      :value="Number(student.grade) / MAX_GRADE"
                      :color="passed ? 'positive' : 'negative'"
                      :track-color="$q.dark.isActive ? 'grey-8' : 'grey-3'"
                      rounded
                      size="8px"
                    />
                  </div>

                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-muted">Статус</div>
                    <div
                      class="text-h6"
                      :class="passed ? 'text-positive' : 'text-negative'"
                    >
                      {{ passed ? 'Сдал' : 'Не сдал' }}
                    </div>
                    <div class="text-caption text-muted q-mt-xs">
                      Порог сдачи — {{ PASS_GRADE }} баллов
                    </div>
                  </div>
                </div>

                <q-separator class="q-my-md" />

                <div class="row q-col-gutter-lg">
                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-muted">Группа</div>
                    <div class="text-subtitle1">
                      {{ student.group || '—' }}
                    </div>
                  </div>

                  <div class="col-12 col-sm-6">
                    <div class="text-caption text-muted">
                      Дата поступления
                    </div>
                    <div class="text-subtitle1">
                      {{ student.enrollmentDate || '—' }}
                    </div>
                  </div>

                  <div class="col-12">
                    <div class="text-caption text-muted">
                      Статус обучения
                    </div>
                    <q-badge
                      class="enrollment-status q-pa-xs"
                      :color="enrollment.color"
                      text-color="white"
                      :label="enrollment.label"
                    />
                    <div
                      v-if="student.status === 'expelled'"
                      class="text-caption text-negative q-mt-xs"
                    >
                      Причина отчисления:
                      {{ student.expelledReason || 'не указана' }}
                    </div>
                    <div
                      v-if="student.status === 'leave'"
                      class="text-caption text-muted q-mt-xs"
                    >
                      Академический отпуск до:
                      {{ student.leaveEndDate || '—' }}
                    </div>
                  </div>
                </div>

                <q-separator class="q-my-md" />

                <div class="row items-center q-col-gutter-sm">
                  <div class="col-auto">
                    <q-btn
                      class="raise-btn"
                      color="primary"
                      icon="trending_up"
                      :label="`Повысить на ${RAISE_STEP}`"
                      no-caps
                      :loading="store.saving"
                      :disable="
                        store.busy || Number(student.grade) >= MAX_GRADE
                      "
                      @click="raiseGrade"
                    />
                  </div>
                  <div class="col-auto">
                    <q-btn
                      outline
                      color="primary"
                      icon="table_view"
                      label="К таблице"
                      no-caps
                      :to="{ name: 'students' }"
                    />
                  </div>
                  <div class="col-12 col-md text-caption text-muted">
                    Оценка отправляется на сервер через PATCH и сразу видна
                    на главной и в списке.
                  </div>
                </div>
              </q-card-section>
            </q-tab-panel>

            <q-tab-panel name="history" class="q-pa-md">
              <div class="text-subtitle1 text-weight-medium">
                История изменений
              </div>
              <div class="text-caption text-muted q-mb-md">
                Демонстрационный журнал: сервер пока не хранит историю
                операций.
              </div>

              <q-timeline color="primary" layout="dense" class="history-list">
                <q-timeline-entry
                  v-for="entry in HISTORY_ENTRIES"
                  :key="entry.title"
                  :title="entry.title"
                  :subtitle="entry.subtitle"
                  :icon="entry.icon"
                  :color="entry.color"
                >
                  <div class="text-body2 text-muted">{{ entry.text }}</div>
                </q-timeline-entry>
              </q-timeline>
            </q-tab-panel>
          </q-tab-panels>
        </q-card>
      </template>

      <template v-else>
        <h1 class="text-h5 q-mt-sm q-mb-md">Студент не найден</h1>

        <q-banner class="error-banner bg-negative text-white q-mb-md" rounded>
          <template #avatar>
            <q-icon name="error" />
          </template>

          Студента с ID «{{ route.params.id }}» нет в списке.
        </q-banner>

        <div class="row q-gutter-sm">
          <q-btn
            class="to-table-btn"
            color="primary"
            icon="arrow_back"
            label="К списку студентов"
            no-caps
            :to="{ name: 'students' }"
          />
          <q-btn
            class="to-home-btn"
            outline
            color="primary"
            icon="home"
            label="На главную"
            no-caps
            :to="{ name: 'home' }"
          />
        </div>
      </template>
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 1080px;
  margin: 0 auto;
}

.status-chip {
  font-weight: 600;
}

.grade-line {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.grade-value {
  font-size: 34px;
  font-weight: 600;
  line-height: 1.2;
}

.loading-state {
  padding: 32px 0;
}

.not-loaded {
  padding: 24px 0;
}

.student-tabs-card {
  overflow: hidden;
}

.student-tab-panels {
  background: transparent;
}

.history-list {
  padding: 0;
}
</style>
