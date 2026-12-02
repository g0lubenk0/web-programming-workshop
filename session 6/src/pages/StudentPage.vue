<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { PASS_GRADE, REDIRECT_SECONDS } from '../constants'
import { findStudent, studentNeighbours, studentStatus } from '../utils/students'

const route = useRoute()
const router = useRouter()

const studentId = computed(() => Number(route.params.id))
const rawId = computed(() => String(route.params.id ?? ''))

const student = computed(() => findStudent(studentId.value))
const neighbours = computed(() => studentNeighbours(studentId.value))

const status = computed(() => (student.value ? studentStatus(student.value.grade) : ''))
const passed = computed(() => Number(student.value?.grade) >= PASS_GRADE)

function goBackToList() {
  router.push('/students')
}

function goTo(id) {
  router.push({ name: 'student', params: { id } })
}

const secondsLeft = ref(REDIRECT_SECONDS)
let countdownTimer = null

function stopCountdown() {
  if (countdownTimer !== null) {
    clearTimeout(countdownTimer)
    countdownTimer = null
  }
}

function startCountdown() {
  stopCountdown()
  secondsLeft.value = REDIRECT_SECONDS

  function tick() {
    secondsLeft.value -= 1

    if (secondsLeft.value <= 0) {
      countdownTimer = null
      router.push('/students')
      return
    }

    countdownTimer = setTimeout(tick, 1000)
  }

  countdownTimer = setTimeout(tick, 1000)
}

watch(
  student,
  (value) => {
    if (value) stopCountdown()
    else startCountdown()
  },
  { immediate: true }
)

onBeforeUnmount(stopCountdown)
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
        @click="goBackToList"
      />

      <template v-if="student">
        <div class="row items-center q-mt-sm q-mb-md">
          <div>
            <h1 class="text-h5 q-mt-none q-mb-xs">{{ student.name }}</h1>
            <div class="text-subtitle2 text-grey-7">
              Студент {{ neighbours.index + 1 }} из {{ neighbours.total }} ·
              параметр адреса <code>id = {{ rawId }}</code>
            </div>
          </div>

          <q-space />

          <q-chip
            class="status-chip"
            :color="passed ? 'positive' : 'negative'"
            text-color="white"
            :label="status"
          />
        </div>

        <q-card flat bordered>
          <q-card-section>
            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <div class="text-caption text-grey-7">Оценка</div>
                <div class="text-h6">
                  {{ student.grade }}
                  <span class="text-caption text-grey-7">
                    (порог {{ PASS_GRADE }})
                  </span>
                </div>
              </div>

              <div class="col-12 col-sm-6">
                <div class="text-caption text-grey-7">Группа</div>
                <div class="text-body1">{{ student.group }}</div>
              </div>

              <div class="col-12 col-sm-6">
                <div class="text-caption text-grey-7">Электронная почта</div>
                <div class="text-body1">{{ student.email }}</div>
              </div>

              <div class="col-12 col-sm-6">
                <div class="text-caption text-grey-7">Город</div>
                <div class="text-body1">{{ student.city }}</div>
              </div>

              <div class="col-12 col-sm-6">
                <div class="text-caption text-grey-7">Дата зачисления</div>
                <div class="text-body1">{{ student.enrolled }}</div>
              </div>

              <div class="col-12 col-sm-6">
                <div class="text-caption text-grey-7">Статус</div>
                <div class="text-body1" :class="passed ? 'text-positive' : 'text-negative'">
                  {{ status }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <div class="row items-center q-gutter-sm q-mt-lg">
          <q-btn
            class="prev-btn"
            outline
            color="primary"
            icon="chevron_left"
            label="Предыдущий"
            no-caps
            :disable="!neighbours.prev"
            @click="goTo(neighbours.prev.id)"
          />
          <q-btn
            class="next-btn"
            outline
            color="primary"
            icon-right="chevron_right"
            label="Следующий"
            no-caps
            :disable="!neighbours.next"
            @click="goTo(neighbours.next.id)"
          />
          <q-space />
          <q-btn
            flat
            color="grey-8"
            label="К таблице студентов"
            no-caps
            @click="goBackToList"
          />
        </div>
      </template>

      <template v-else>
        <h1 class="text-h5 q-mt-sm q-mb-md">Студент не найден</h1>

        <q-banner class="error-banner bg-red-1 text-negative q-mb-md" rounded>
          <template #avatar>
            <q-icon name="error" />
          </template>

          Студента с ID «{{ rawId }}» нет в списке.
          <template v-if="secondsLeft > 0">
            Через {{ secondsLeft }} с откроется таблица студентов.
          </template>
        </q-banner>

        <q-linear-progress
          v-if="secondsLeft > 0"
          class="q-mb-md"
          :value="secondsLeft / REDIRECT_SECONDS"
          color="negative"
          track-color="red-1"
          rounded
          size="8px"
        />

        <div class="row q-gutter-sm">
          <q-btn
            class="back-now-btn"
            color="primary"
            icon="arrow_back"
            label="К списку сейчас"
            no-caps
            @click="goBackToList"
          />
          <q-btn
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
</style>
