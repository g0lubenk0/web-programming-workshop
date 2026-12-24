<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'

import {
  ENROLLMENT_STATUSES,
  ENROLLMENT_STATUS_OPTIONS,
  GROUP_OPTIONS,
} from '../constants'

const $q = useQuasar()

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  student: { type: Object, default: null },
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['save'])

const step = ref(1)
const personalFormRef = ref(null)
const academicFormRef = ref(null)
const personalValid = ref(false)
const academicValid = ref(false)

const form = reactive({
  name: '',
  grade: '',
  group: '',
  enrollmentDate: '',
  status: 'active',
  expelledReason: '',
  leaveEndDate: '',
})

function fillForm(student) {
  Object.assign(form, {
    name: student?.name ?? '',
    grade: student?.grade ?? '',
    group: student?.group ?? '',
    enrollmentDate: student?.enrollmentDate ?? '',
    status: student?.status ?? 'active',
    expelledReason: student?.expelledReason ?? '',
    leaveEndDate: student?.leaveEndDate ?? '',
  })
}

watch(show, async (isOpen) => {
  if (!isOpen) return

  fillForm(props.student)
  step.value = 1
  personalValid.value = false
  academicValid.value = false

  await nextTick()
  personalFormRef.value?.resetValidation()
})

watch(step, async (value) => {
  await nextTick()

  if (value === 2) academicFormRef.value?.resetValidation()
  if (value === 1) personalFormRef.value?.resetValidation()
})

const nameRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа',
]

const gradeRules = [
  (val) => (val !== '' && val !== null) || 'Введите оценку',
  (val) => (Number(val) >= 0 && Number(val) <= 100) || 'Оценка от 0 до 100',
]

const groupRules = [(val) => !!val || 'Выберите группу']

const enrollmentDateRules = [
  (val) => !!val || 'Укажите дату',
  (val) => {
    if (!val) return true
    return new Date(val) <= new Date() || 'Дата не может быть в будущем'
  },
]

const expelledReasonRules = [
  (val) => {
    if (form.status !== 'expelled') return true
    return Boolean(val && val.trim()) || 'Укажите причину отчисления'
  },
]

const leaveEndDateRules = [
  (val) => {
    if (form.status !== 'leave') return true
    return Boolean(val) || 'Укажите дату окончания отпуска'
  },
  (val) => {
    if (form.status !== 'leave' || !val || !form.enrollmentDate) return true
    return (
      new Date(val) >= new Date(form.enrollmentDate) ||
      'Дата окончания не может быть раньше даты поступления'
    )
  },
]

const statusLabel = computed(
  () =>
    ENROLLMENT_STATUSES[form.status]?.label ??
    ENROLLMENT_STATUS_OPTIONS.find((option) => option.value === form.status)
      ?.label ??
    form.status
)

const summaryRows = computed(() => {
  const rows = [
    { label: 'Имя', value: form.name.trim() || '—' },
    { label: 'Группа', value: form.group || '—' },
    { label: 'Оценка', value: form.grade === '' ? '—' : String(form.grade) },
    { label: 'Дата поступления', value: form.enrollmentDate || '—' },
    { label: 'Статус обучения', value: statusLabel.value },
  ]

  if (form.status === 'expelled') {
    rows.push({
      label: 'Причина отчисления',
      value: form.expelledReason.trim() || '—',
    })
  }

  if (form.status === 'leave') {
    rows.push({
      label: 'Окончание отпуска',
      value: form.leaveEndDate || '—',
    })
  }

  return rows
})

async function toAcademic() {
  const valid = await personalFormRef.value?.validate()
  if (!valid) return

  personalValid.value = true
  step.value = 2
}

async function toSummary() {
  const valid = await academicFormRef.value?.validate()
  if (!valid) return

  academicValid.value = true
  step.value = 3
}

function onSubmit() {
  if (props.saving) return

  // Кнопки шагов проверяют формы, а здесь — страховка от перехода
  // по заголовкам stepper в обход валидации.
  if (!personalValid.value) {
    step.value = 1
    return
  }

  if (!academicValid.value) {
    step.value = 2
    return
  }

  emit('save', {
    name: form.name.trim(),
    grade: Number(form.grade),
    group: form.group,
    enrollmentDate: form.enrollmentDate,
    status: form.status,
    expelledReason:
      form.status === 'expelled' ? form.expelledReason.trim() : '',
    leaveEndDate: form.status === 'leave' ? form.leaveEndDate : '',
  })
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card class="student-dialog">
      <q-card-section class="dialog-header">
        <div>
          <div class="text-h6">
            {{ student ? 'Редактирование студента' : 'Новый студент' }}
          </div>
          <div class="text-caption text-muted">
            Шаг {{ step }} из 3
          </div>
        </div>
        <q-icon
          :name="student ? 'edit' : 'person_add'"
          size="28px"
          color="primary"
        />
      </q-card-section>

      <q-separator />

      <q-stepper
        v-model="step"
        class="student-stepper"
        color="primary"
        animated
        flat
        linear
        :vertical="$q.screen.xs"
      >
        <q-step
          :name="1"
          title="Личные данные"
          icon="person"
          :done="step > 1"
        >
          <q-form
            ref="personalFormRef"
            greedy
            @submit.stop.prevent="toAcademic"
          >
            <div class="text-body2 text-muted q-mb-md">
              Начнём с имени студента.
            </div>

            <q-input
              v-model="form.name"
              class="name-input"
              label="Имя"
              outlined
              autofocus
              lazy-rules
              :rules="nameRules"
              :disable="saving"
            >
              <template #prepend>
                <q-icon name="person" />
              </template>
            </q-input>
          </q-form>

          <q-stepper-navigation>
            <q-btn
              class="stepper-next"
              color="primary"
              label="Далее"
              icon-right="arrow_forward"
              no-caps
              :disable="saving"
              @click="toAcademic"
            />
          </q-stepper-navigation>
        </q-step>

        <q-step
          :name="2"
          title="Учебные данные"
          icon="school"
          :done="step > 2"
        >
          <q-form ref="academicFormRef" greedy @submit.stop.prevent="toSummary">
            <div class="q-gutter-md">
              <div class="row q-col-gutter-md">
                <div class="col-12 col-sm-6">
                  <q-select
                    v-model="form.group"
                    class="group-input"
                    :options="GROUP_OPTIONS"
                    label="Группа *"
                    outlined
                    emit-value
                    map-options
                    options-cover
                    lazy-rules
                    :rules="groupRules"
                    :disable="saving"
                  />
                </div>

                <div class="col-12 col-sm-6">
                  <q-input
                    v-model="form.grade"
                    class="grade-input"
                    label="Оценка (0-100)"
                    type="number"
                    outlined
                    lazy-rules
                    :rules="gradeRules"
                    :disable="saving"
                  />
                </div>
              </div>

              <q-input
                v-model="form.enrollmentDate"
                class="enrollment-date-input"
                label="Дата поступления *"
                outlined
                lazy-rules
                :rules="enrollmentDateRules"
                :disable="saving"
              >
                <template #append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      v-if="!saving"
                      cover
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="form.enrollmentDate" mask="YYYY-MM-DD">
                        <div class="row items-center justify-end">
                          <q-btn
                            v-close-popup
                            label="Закрыть"
                            color="primary"
                            flat
                          />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>

              <div>
                <div class="text-caption text-muted q-mb-xs">
                  Статус обучения
                </div>
                <q-option-group
                  v-model="form.status"
                  class="status-group"
                  :options="ENROLLMENT_STATUS_OPTIONS"
                  color="primary"
                  inline
                  :disable="saving"
                />
              </div>

              <q-input
                v-if="form.status === 'expelled'"
                v-model="form.expelledReason"
                class="expelled-reason-input"
                label="Причина отчисления *"
                outlined
                lazy-rules
                :rules="expelledReasonRules"
                :disable="saving"
              />

              <q-input
                v-if="form.status === 'leave'"
                v-model="form.leaveEndDate"
                class="leave-end-date-input"
                label="Окончание отпуска *"
                outlined
                lazy-rules
                :rules="leaveEndDateRules"
                :disable="saving"
              >
                <template #append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy
                      v-if="!saving"
                      cover
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date v-model="form.leaveEndDate" mask="YYYY-MM-DD">
                        <div class="row items-center justify-end">
                          <q-btn
                            v-close-popup
                            label="Закрыть"
                            color="primary"
                            flat
                          />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </div>
          </q-form>

          <q-stepper-navigation>
            <q-btn
              class="stepper-back"
              flat
              color="primary"
              label="Назад"
              icon="arrow_back"
              no-caps
              :disable="saving"
              @click="step = 1"
            />
            <q-btn
              class="stepper-next q-ml-sm"
              color="primary"
              label="Далее"
              icon-right="arrow_forward"
              no-caps
              :disable="saving"
              @click="toSummary"
            />
          </q-stepper-navigation>
        </q-step>

        <q-step :name="3" title="Подтверждение" icon="check">
          <div class="text-body2 text-muted q-mb-md">
            Проверьте данные перед сохранением.
          </div>

          <q-list bordered separator class="summary-list">
            <q-item
              v-for="row in summaryRows"
              :key="row.label"
              class="summary-row"
            >
              <q-item-section>
                <q-item-label caption class="text-muted">
                  {{ row.label }}
                </q-item-label>
                <q-item-label class="summary-value">
                  {{ row.value }}
                </q-item-label>
              </q-item-section>
            </q-item>
          </q-list>

          <q-stepper-navigation>
            <q-btn
              class="stepper-back"
              flat
              color="primary"
              label="Назад"
              icon="arrow_back"
              no-caps
              :disable="saving"
              @click="step = 2"
            />
            <q-btn
              class="save-btn q-ml-sm"
              color="primary"
              label="Сохранить"
              icon="save"
              no-caps
              :loading="saving"
              :disable="saving"
              @click="onSubmit"
            />
          </q-stepper-navigation>
        </q-step>
      </q-stepper>

      <q-separator />

      <q-card-actions align="right" class="q-px-md q-pb-md">
        <q-btn flat label="Отмена" v-close-popup :disable="saving" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.student-dialog {
  width: 620px;
  max-width: 94vw;
  max-height: 92vh;
  overflow-y: auto;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.student-stepper {
  background: transparent;
}

.summary-list {
  border-radius: 8px;
}

.summary-value {
  white-space: normal;
  overflow-wrap: anywhere;
}

@media (max-width: 599.98px) {
  .student-stepper :deep(.q-stepper__title) {
    font-size: 13px;
  }

  .student-stepper :deep(.q-stepper__content) {
    padding: 12px 16px 4px;
  }

  .student-stepper :deep(.q-stepper__step-inner--vertical) {
    padding: 0 16px 16px 24px;
  }

  .student-stepper :deep(.q-stepper__nav) {
    padding-top: 12px;
    padding-bottom: 12px;
  }
}
</style>
