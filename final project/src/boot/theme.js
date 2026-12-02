import { Dark } from 'quasar'

import { STORAGE_KEYS } from '../constants'

export default function () {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme)

    if (saved === 'dark') Dark.set(true)
    else if (saved === 'light') Dark.set(false)
  } catch (error) {
    console.warn('Не удалось прочитать тему из localStorage', error)
  }
}
