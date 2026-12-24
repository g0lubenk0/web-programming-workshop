import { defineStore } from 'pinia'
import { Dark } from 'quasar'

import { useLocalStorage } from '../composables/useLocalStorage'

export const THEME_OPTIONS = [
  {
    value: 'light',
    label: 'Светлая',
    hint: 'Всегда светлое оформление',
    icon: 'light_mode',
  },
  {
    value: 'dark',
    label: 'Тёмная',
    hint: 'Всегда тёмное оформление',
    icon: 'dark_mode',
  },
  {
    value: 'auto',
    label: 'Авто',
    hint: 'Как в системе',
    icon: 'brightness_auto',
  },
]

const THEME_VALUES = THEME_OPTIONS.map((option) => option.value)

export const useUiStore = defineStore('ui', () => {
  const themeMode = useLocalStorage('ui-theme', 'auto')

  function applyTheme() {
    const mode = THEME_VALUES.includes(themeMode.value)
      ? themeMode.value
      : 'auto'

    // Quasar принимает boolean или 'auto'; строки dark/light — наш формат
    // хранения выбора пользователя.
    Dark.set(mode === 'auto' ? 'auto' : mode === 'dark')
  }

  function setThemeMode(mode) {
    if (!THEME_VALUES.includes(mode)) return

    themeMode.value = mode
    applyTheme()
  }

  function toggleDark() {
    setThemeMode(Dark.isActive ? 'light' : 'dark')
  }

  return { themeMode, applyTheme, setThemeMode, toggleDark }
})
