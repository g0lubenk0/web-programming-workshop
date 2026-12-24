import axios from 'axios'

// Адрес встраивается на этапе сборки через build.defineEnv в quasar.config.js.
export const API_URL = import.meta.env.API_URL || 'http://localhost:3000'

export const api = axios.create({
  baseURL: API_URL,
  timeout: 5000,
})

export function apiErrorMessage(error) {
  if (error.response) {
    return `Ошибка сервера: HTTP ${error.response.status}`
  }

  return 'Не удалось связаться с сервером. Проверьте API.'
}
