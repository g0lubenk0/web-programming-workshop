<script setup>
import { nextTick, reactive, ref, watch } from 'vue'

import {
  ENROLLMENT_STATUS_OPTIONS,
  GROUP_OPTIONS,
} from '../constants'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  student: { type: Object, default: null },

  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['save'])

const formRef = ref(null)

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

  await nextTick()
  formRef.value?.resetValidation()
})

const nameRules = [(val) => (val && val.trim().length >= 2) || 'Минимум 2 символа']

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

function onSubmit() {
  if (props.saving) return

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
    <q-card class="student-dialog" style="width: 480px; max-width: 92vw">
      <q-card-section>
        <div class="text-h6">
          {{ student ? 'Редактирование' : 'Новый студент' }}
        </div>
      </q-card-section>

      <q-form ref="formRef" greedy @submit="onSubmit">
        <q-card-section class="q-gutter-md">
          <q-input
            v-model="form.name"
            class="name-input"
            label="Имя"
            outlined
            autofocus
            lazy-rules
            :rules="nameRules"
            :disable="saving"
          />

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
            <div class="text-caption text-grey-7 q-mb-xs">Статус обучения</div>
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
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Отмена" v-close-popup :disable="saving" />
          <q-btn
            class="save-btn"
            color="primary"
            label="Сохранить"
            type="submit"
            :loading="saving"
            :disable="saving"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.student-dialog {
  max-height: 92vh;
  overflow-y: auto;
}
</style>
