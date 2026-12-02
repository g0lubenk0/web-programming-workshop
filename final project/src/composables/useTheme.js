import { computed } from 'vue'
import { useQuasar } from 'quasar'

import { STORAGE_KEYS } from '../constants'

export function useTheme() {
  const $q = useQuasar()

  const isDark = computed(() => $q.dark.isActive)

  const themeIcon = computed(() => (isDark.value ? 'light_mode' : 'dark_mode'))
  const themeLabel = computed(() =>
    isDark.value ? 'Светлая тема' : 'Тёмная тема'
  )

  function toggle() {
    const next = !isDark.value
    $q.dark.set(next)

    try {
      localStorage.setItem(STORAGE_KEYS.theme, next ? 'dark' : 'light')
    } catch (error) {
      console.warn('Не удалось сохранить тему в localStorage', error)
    }
  }

  return { isDark, themeIcon, themeLabel, toggle }
}
