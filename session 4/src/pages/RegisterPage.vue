<script setup>
import { ref, nextTick } from 'vue'

const formRef = ref(null)
const name = ref('')
const email = ref('')
const age = ref(null)
const agree = ref(false)
const registered = ref(null)

const nameRules = [
  (val) => (val && val.trim().length >= 2) || 'Имя: минимум 2 символа',
]

const emailRules = [
  (val) => {
    const value = (val || '').trim()
    return (value.includes('@') && value.includes('.')) ||
      'Почта: нужны символы @ и точка'
  },
]

const ageRules = [
  (val) =>
    (val !== null && val !== '' && val >= 18 && val <= 100) ||
    'Возраст: число от 18 до 100',
]

function submit() {
  registered.value = {
    name: name.value.trim(),
    email: email.value.trim(),
    age: age.value,
  }
}

function onReset() {
  name.value = ''
  email.value = ''
  age.value = null
  agree.value = false
  registered.value = null

  nextTick(() => {
    formRef.value.resetValidation()
    setTimeout(() => formRef.value.resetValidation(), 0)
  })
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-md">Регистрация</h1>

      <q-card flat bordered>
        <q-card-section>
          <q-form
            ref="formRef"
            greedy
            class="register-form"
            @submit="submit"
            @reset="onReset"
          >
            <q-input
              v-model="name"
              label="Имя"
              outlined
              dense
              lazy-rules
              :rules="nameRules"
              class="q-mb-md"
            />

            <q-input
              v-model="email"
              label="Почта"
              type="email"
              outlined
              dense
              lazy-rules
              :rules="emailRules"
              class="q-mb-md"
            />

            <q-input
              v-model.number="age"
              label="Возраст"
              type="number"
              outlined
              dense
              lazy-rules
              :rules="ageRules"
              class="q-mb-md"
            />

            <q-toggle v-model="agree" label="Согласен с условиями" class="agree" />

            <div class="row q-gutter-sm q-mt-md">
              <q-btn
                class="submit"
                type="submit"
                color="primary"
                label="Отправить"
                no-caps
                :disable="!agree"
              />
              <q-btn class="reset" type="reset" flat label="Очистить" no-caps />
            </div>
          </q-form>
        </q-card-section>
      </q-card>

      <q-banner v-if="registered" rounded class="result bg-positive text-white q-mt-md">
        <div class="text-subtitle2">Регистрация принята</div>
        <div class="text-body2">
          {{ registered.name }}, {{ registered.email }}, возраст {{ registered.age }}
        </div>
      </q-banner>
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 480px;
  margin: 0 auto;
}
</style>
