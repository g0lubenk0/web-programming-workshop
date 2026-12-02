<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'

import { DEMO_LOGIN, DEMO_PASSWORD } from '../constants'
import { useTheme } from '../composables/useTheme'
import { useAuthStore } from '../stores/auth'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const { themeIcon, themeLabel, toggle: toggleTheme } = useTheme()

const formRef = ref(null)
const form = ref({ login: '', password: '' })
const showPassword = ref(false)

const loginRules = [
  (val) => Boolean(val && String(val).trim()) || 'Введите логин',
]

const passwordRules = [
  (val) => Boolean(val) || 'Введите пароль',
  (val) => String(val).length >= 6 || 'Минимум 6 символов',
]

const redirectTarget = computed(() => {
  const value = route.query.redirect
  const target = Array.isArray(value) ? value[0] : value

  if (
    typeof target === 'string' &&
    target.startsWith('/') &&
    !target.startsWith('//')
  ) {
    return target
  }

  return null
})

function fillDemo() {
  form.value.login = DEMO_LOGIN
  form.value.password = DEMO_PASSWORD
}

async function onSubmit() {
  if (auth.loading) return

  const ok = await auth.login({
    login: form.value.login,
    password: form.value.password,
  })

  if (!ok) {
    $q.notify({
      type: 'negative',
      message: auth.error || 'Не удалось войти',
    })
    return
  }

  $q.notify({
    type: 'positive',
    message: `Добро пожаловать, ${auth.displayName}`,
    timeout: 1500,
  })

  if (redirectTarget.value) router.replace(redirectTarget.value)
  else router.replace({ name: 'home' })
}
</script>

<template>
  <div class="login-page">
    <div class="login-topbar">
      <q-icon name="local_library" size="26px" color="primary" />
      <div class="text-subtitle1 q-ml-sm">Библиотека книг</div>
      <q-space />
      <q-btn
        class="theme-btn"
        flat
        round
        dense
        :icon="themeIcon"
        :aria-label="themeLabel"
        @click="toggleTheme"
      >
        <q-tooltip>{{ themeLabel }}</q-tooltip>
      </q-btn>
    </div>

    <div class="login-content">
      <div class="row q-col-gutter-lg items-center justify-center login-grid">
        <div class="col-12 col-md-6 login-intro">
          <h1 class="text-h5 q-mt-none q-mb-sm">Каталог библиотеки</h1>
          <p class="text-body2 text-grey-8">
            Итоговый проект: учёт книжного фонда с выдачей читателям.
            Таблица с поиском и сортировкой, карточка книги, статистика
            по жанрам, REST API на JSON Server и защита страниц.
          </p>

          <div class="row q-gutter-xs q-mb-md">
            <q-chip dense square color="blue-1" text-color="primary">Vue 3</q-chip>
            <q-chip dense square color="green-1" text-color="positive">Quasar</q-chip>
            <q-chip dense square color="deep-orange-1" text-color="deep-orange-8">Pinia</q-chip>
            <q-chip dense square color="grey-3" text-color="grey-9">REST API</q-chip>
          </div>

          <q-list dense class="intro-list">
            <q-item>
              <q-item-section avatar>
                <q-icon name="check_circle" color="positive" size="20px" />
              </q-item-section>
              <q-item-section>Содержательные страницы доступны только после входа</q-item-section>
            </q-item>
            <q-item>
              <q-item-section avatar>
                <q-icon name="check_circle" color="positive" size="20px" />
              </q-item-section>
              <q-item-section>После входа вы вернётесь на запрошенный адрес</q-item-section>
            </q-item>
            <q-item>
              <q-item-section avatar>
                <q-icon name="check_circle" color="positive" size="20px" />
              </q-item-section>
              <q-item-section>Вход учебный: логин и пароль проверяет store</q-item-section>
            </q-item>
          </q-list>
        </div>

        <div class="col-12 col-sm-9 col-md-5">
          <q-card class="login-card" flat bordered>
            <q-card-section>
              <div class="text-h6">Вход в систему</div>
              <div class="text-caption text-grey-7">
                Учебная учётная запись библиотекаря
              </div>
            </q-card-section>

            <q-card-section class="q-pt-none">
              <q-banner class="demo-banner bg-blue-1 text-primary q-mb-md" rounded>
                <template #avatar>
                  <q-icon name="vpn_key" />
                </template>

                <div class="text-caption">
                  Логин: <code class="demo-login">{{ DEMO_LOGIN }}</code>
                  · Пароль: <code class="demo-password">{{ DEMO_PASSWORD }}</code>
                </div>

                <template #action>
                  <q-btn
                    class="fill-demo"
                    flat
                    dense
                    color="primary"
                    label="Подставить"
                    no-caps
                    @click="fillDemo"
                  />
                </template>
              </q-banner>

              <q-banner
                v-if="redirectTarget"
                class="bg-amber-1 text-deep-orange-9 q-mb-md"
                rounded
              >
                <template #avatar>
                  <q-icon name="lock" />
                </template>
                Страница <code>{{ redirectTarget }}</code> доступна только
                после входа.
              </q-banner>

              <q-banner
                v-if="auth.error"
                class="login-error bg-red-1 text-negative q-mb-md"
                rounded
              >
                <template #avatar>
                  <q-icon name="error" />
                </template>
                {{ auth.error }}
              </q-banner>

              <q-form ref="formRef" greedy @submit="onSubmit">
                <q-input
                  v-model="form.login"
                  class="login-input q-mb-md"
                  label="Логин"
                  outlined
                  autofocus
                  autocomplete="username"
                  lazy-rules
                  :rules="loginRules"
                  :disable="auth.loading"
                >
                  <template #prepend>
                    <q-icon name="person" />
                  </template>
                </q-input>

                <q-input
                  v-model="form.password"
                  class="password-input q-mb-md"
                  label="Пароль"
                  outlined
                  autocomplete="current-password"
                  lazy-rules
                  :rules="passwordRules"
                  :type="showPassword ? 'text' : 'password'"
                  :disable="auth.loading"
                >
                  <template #prepend>
                    <q-icon name="lock" />
                  </template>
                  <template #append>
                    <q-icon
                      :name="showPassword ? 'visibility_off' : 'visibility'"
                      class="cursor-pointer"
                      aria-label="Показать пароль"
                      @click="showPassword = !showPassword"
                    />
                  </template>
                </q-input>

                <q-btn
                  class="submit-btn full-width"
                  color="primary"
                  label="Войти"
                  type="submit"
                  no-caps
                  :loading="auth.loading"
                  :disable="auth.loading"
                />
              </q-form>
            </q-card-section>

            <q-card-section class="q-pt-none">
              <div class="text-caption text-grey-7">
                Настоящей проверки на сервере нет: JSON Server не умеет
                авторизацию, поэтому вход — учебная имитация в Pinia-store.
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.login-topbar {
  display: flex;
  align-items: center;
  padding: 12px 20px;
}

.login-content {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 8px 16px 40px;
}

.login-grid {
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
}

.login-intro {
  padding-right: 8px;
}

.login-card {
  border-radius: 10px;
}

.intro-list {
  max-width: 520px;
}

.intro-list :deep(.q-item) {
  padding-left: 0;
  padding-right: 0;
  min-height: 32px;
}

.intro-list :deep(.q-item__section--avatar) {
  min-width: 28px;
}
</style>
