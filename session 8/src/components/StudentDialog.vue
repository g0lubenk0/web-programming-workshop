<script setup>
import { nextTick, reactive, ref, watch } from 'vue'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({

  student: { type: Object, default: null },

  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['save'])

const formRef = ref(null)
const form = reactive({ name: '', grade: '' })

watch(show, async (isOpen) => {
  if (!isOpen) return

  form.name = props.student ? props.student.name : ''
  form.grade = props.student ? props.student.grade : ''

  await nextTick()
  formRef.value?.resetValidation()
})

const nameRules = [(val) => (val && val.trim().length >= 2) || 'Минимум 2 символа']

const gradeRules = [
  (val) => (val !== '' && val !== null) || 'Введите оценку',
  (val) => (Number(val) >= 0 && Number(val) <= 100) || 'Оценка от 0 до 100',
]

function onSubmit() {

  if (props.saving) return

  emit('save', {
    name: form.name.trim(),
    grade: Number(form.grade),
  })
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card class="student-dialog" style="min-width: 340px; max-width: 92vw">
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
