import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import {
  DEMO_LOGIN,
  DEMO_PASSWORD,
  DEMO_USER_NAME,
  DEMO_USER_ROLE,
  STORAGE_KEYS,
} from '../constants'

function readSavedUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.auth)
    if (!raw) return null

    const parsed = JSON.parse(raw)

    return parsed && typeof parsed === 'object' && parsed.login ? parsed : null
  } catch (error) {
    console.warn('Не удалось прочитать флаг входа из localStorage', error)
    return null
  }
}

function saveUser(user) {
  try {
    localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(user))
  } catch (error) {
    console.warn('Не удалось сохранить флаг входа в localStorage', error)
  }
}

function clearUser() {
  try {
    localStorage.removeItem(STORAGE_KEYS.auth)
  } catch (error) {
    console.warn('Не удалось удалить флаг входа из localStorage', error)
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(readSavedUser())

  const loading = ref(false)

  const error = ref('')

  const isAuthenticated = computed(() => user.value !== null)
  const displayName = computed(() => user.value?.name ?? '')
  const role = computed(() => user.value?.role ?? '')
  const loginName = computed(() => user.value?.login ?? '')

  async function login({ login, password }) {
    if (loading.value) return false

    loading.value = true
    error.value = ''

    try {
      await new Promise((resolve) => setTimeout(resolve, 500))

      const normalized = String(login ?? '').trim().toLowerCase()
      const secret = String(password ?? '')

      if (normalized !== DEMO_LOGIN || secret !== DEMO_PASSWORD) {
        error.value = 'Неверный логин или пароль'
        return false
      }

      user.value = {
        login: DEMO_LOGIN,
        name: DEMO_USER_NAME,
        role: DEMO_USER_ROLE,
      }
      saveUser(user.value)
      return true
    } finally {
      loading.value = false
    }
  }

  function logout() {
    user.value = null
    error.value = ''
    clearUser()
  }

  return {
    user,
    loading,
    error,
    isAuthenticated,
    displayName,
    role,
    loginName,
    login,
    logout,
  }
})
