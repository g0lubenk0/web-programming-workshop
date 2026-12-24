<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import ThemeSwitcher from '../components/ThemeSwitcher.vue'
import { useAuthStore } from '../stores/auth'

const MAX_ATTEMPTS = 3
const LOCK_SECONDS = 10

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const username = ref('')
const password = ref('')
const errorMessage = ref('')

const failedAttempts = ref(0)
const lockSeconds = ref(0)
let lockTimer = null
let lockUntil = 0

const isLocked = computed(() => lockSeconds.value > 0)

const buttonLabel = computed(() =>
  isLocked.value ? `Подождите ${lockSeconds.value} с` : 'Войти'
)

const loginError = computed(() =>
  isLocked.value
    ? `Слишком много неудачных попыток. Повторите через ${lockSeconds.value} с.`
    : errorMessage.value
)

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

const usernameRules = [
  (val) => Boolean(val && val.trim()) || 'Введите логин',
]

const passwordRules = [(val) => Boolean(val) || 'Введите пароль']

function stopLock() {
  if (lockTimer) clearInterval(lockTimer)

  lockTimer = null
  lockUntil = 0
  lockSeconds.value = 0
  failedAttempts.value = 0
}

function tickLock() {
  const left = lockUntil - Date.now()

  if (left <= 0) {
    stopLock()
    return
  }

  lockSeconds.value = Math.ceil(left / 1000)
}

function startLock() {
  lockUntil = Date.now() + LOCK_SECONDS * 1000
  lockSeconds.value = LOCK_SECONDS
  failedAttempts.value = 0
  errorMessage.value = ''

  if (lockTimer) clearInterval(lockTimer)
  lockTimer = setInterval(tickLock, 250)
}

async function onSubmit() {
  if (auth.loading || isLocked.value) return

  errorMessage.value = ''

  const ok = await auth.login(username.value, password.value)

  if (!ok) {
    failedAttempts.value += 1
    errorMessage.value = auth.error || 'Не удалось войти'

    if (failedAttempts.value >= MAX_ATTEMPTS) startLock()
    return
  }

  failedAttempts.value = 0
  router.replace(redirectTarget.value || '/students')
}

onBeforeUnmount(() => {
  if (lockTimer) clearInterval(lockTimer)
})
</script>

<template>
  <div class="login-page">
    <div class="login-theme">
      <ThemeSwitcher />
    </div>

    <q-card class="login-card" flat bordered>
      <q-card-section>
        <div class="row items-center">
          <q-icon name="school" size="28px" color="primary" />
          <div class="text-h6 q-ml-sm">Управление студентами</div>
        </div>
        <div class="text-caption text-muted q-mt-xs">
          Вход в учебное приложение
        </div>
      </q-card-section>

      <q-form greedy @submit="onSubmit">
        <q-card-section class="q-gutter-md q-pt-none">
          <q-input
            v-model="username"
            class="username-input"
            label="Логин"
            outlined
            autofocus
            autocomplete="username"
            lazy-rules
            :rules="usernameRules"
            :disable="auth.loading || isLocked"
          >
            <template #prepend>
              <q-icon name="person" />
            </template>
          </q-input>

          <q-input
            v-model="password"
            class="password-input"
            label="Пароль"
            type="password"
            outlined
            autocomplete="current-password"
            lazy-rules
            :rules="passwordRules"
            :disable="auth.loading || isLocked"
          >
            <template #prepend>
              <q-icon name="lock" />
            </template>
          </q-input>

          <q-banner
            v-if="loginError"
            class="login-error bg-negative text-white"
            rounded
          >
            <template #avatar>
              <q-icon name="error" />
            </template>
            {{ loginError }}
          </q-banner>

          <q-btn
            class="submit-btn full-width"
            color="primary"
            :label="buttonLabel"
            type="submit"
            no-caps
            :loading="auth.loading"
            :disable="auth.loading || isLocked"
          />
        </q-card-section>
      </q-form>

      <q-separator />

      <q-card-section class="text-caption text-muted">
        Учебная запись: <code>teacher</code> / <code>12345</code>
      </q-card-section>
    </q-card>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  position: relative;
  background: var(--app-bg);
}

.login-theme {
  position: absolute;
  top: 12px;
  right: 12px;
}

.login-card {
  width: 380px;
  max-width: 100%;
  border-radius: 10px;
}
</style>
