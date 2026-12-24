import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { errorMessage, findUser } from '../api/auth'
import { useLocalStorage } from '../composables/useLocalStorage'

export const useAuthStore = defineStore('auth', () => {
  const user = useLocalStorage('auth-user', null)

  const loading = ref(false)
  const error = ref('')

  const isAuthenticated = computed(() => Boolean(user.value?.username))
  const displayName = computed(() => user.value?.name ?? '')

  async function login(username, password) {
    if (loading.value) return false

    loading.value = true
    error.value = ''

    try {
      const found = await findUser(
        String(username ?? '').trim(),
        String(password ?? '')
      )

      if (!found) {
        error.value = 'Неверный логин или пароль'
        return false
      }

      user.value = {
        id: found.id,
        username: found.username,
        name: found.name,
      }

      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      loading.value = false
    }
  }

  function logout() {
    user.value = null
    error.value = ''
  }

  return {
    user,
    loading,
    error,
    isAuthenticated,
    displayName,
    login,
    logout,
  }
})
