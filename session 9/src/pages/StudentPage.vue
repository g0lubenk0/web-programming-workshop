<script setup>
import { computed } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute } from 'vue-router'

import {
  ENROLLMENT_STATUSES,
  MAX_GRADE,
  PASS_GRADE,
  RAISE_STEP,
} from '../constants'
import { useStudentsStore } from '../stores/students'

const route = useRoute()
const $q = useQuasar()
const store = useStudentsStore()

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

      <div v-else-if="!store.loaded" class="not-loaded text-grey-7">
        Данные ещё не загружены. Проверьте, запущен ли JSON Server,
        и повторите загрузку.
      </div>

      <template v-else-if="student">
        <div class="row items-center q-mt-sm q-mb-md">
          <div>
            <h1 class="text-h5 q-mt-none q-mb-xs">{{ student.name }}</h1>
            <div class="text-subtitle2 text-grey-7">
              ID: {{ student.id }} · параметр адреса
              <code>id = {{ route.params.id }}</code>
            </div>
          </div>

          <q-space />

          <q-chip
            class="status-chip"
            :color="passed ? 'positive' : 'negative'"
            text-color="white"
            :label="passed ? 'Сдал' : 'Не сдал'"
          />
        </div>

        <q-card flat bordered class="student-card">
          <q-card-section>
            <div class="row q-col-gutter-lg items-center">
              <div class="col-12 col-sm-6">
                <div class="text-caption text-grey-7">Оценка</div>
                <div class="grade-line">
                  <span class="grade-value">{{ student.grade }}</span>
                  <span class="text-subtitle1 text-grey-6">
                    из {{ MAX_GRADE }}
                  </span>
                </div>
                <q-linear-progress
                  class="q-mt-sm"
                  :value="Number(student.grade) / MAX_GRADE"
                  :color="passed ? 'positive' : 'negative'"
                  track-color="grey-3"
                  rounded
                  size="8px"
                />
              </div>

              <div class="col-12 col-sm-6">
                <div class="text-caption text-grey-7">Статус</div>
                <div
                  class="text-h6"
                  :class="passed ? 'text-positive' : 'text-negative'"
                >
                  {{ passed ? 'Сдал' : 'Не сдал' }}
                </div>
                <div class="text-caption text-grey-7 q-mt-xs">
                  Порог сдачи — {{ PASS_GRADE }} баллов
                </div>
              </div>
            </div>

            <q-separator class="q-my-md" />

            <div class="row q-col-gutter-lg">
              <div class="col-12 col-sm-6">
                <div class="text-caption text-grey-7">Группа</div>
                <div class="text-subtitle1">{{ student.group || '—' }}</div>
              </div>

              <div class="col-12 col-sm-6">
                <div class="text-caption text-grey-7">Дата поступления</div>
                <div class="text-subtitle1">
                  {{ student.enrollmentDate || '—' }}
                </div>
              </div>

              <div class="col-12">
                <div class="text-caption text-grey-7">Статус обучения</div>
                <q-badge
                  class="enrollment-status"
                  :color="enrollment.color"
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
                  class="text-caption text-grey-8 q-mt-xs"
                >
                  Академический отпуск до:
                  {{ student.leaveEndDate || '—' }}
                </div>
              </div>
            </div>

            <q-separator class="q-my-md" />

            <div class="row items-center q-gutter-sm">
              <q-btn
                class="raise-btn"
                color="primary"
                icon="trending_up"
                :label="`Повысить на ${RAISE_STEP}`"
                no-caps
                :loading="store.saving"
                :disable="store.busy || Number(student.grade) >= MAX_GRADE"
                @click="raiseGrade"
              />
              <q-btn
                outline
                color="primary"
                icon="table_view"
                label="К таблице"
                no-caps
                :to="{ name: 'students' }"
              />
              <q-space />
              <span class="text-caption text-grey-7">
                Оценка отправляется на сервер через PATCH и сразу видна
                на главной и в таблице.
              </span>
            </div>
          </q-card-section>
        </q-card>
      </template>

      <template v-else>
        <h1 class="text-h5 q-mt-sm q-mb-md">Студент не найден</h1>

        <q-banner class="error-banner bg-red-1 text-negative q-mb-md" rounded>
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
            color="grey-8"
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
</style>
