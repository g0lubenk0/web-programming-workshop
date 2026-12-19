import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
  timeout: 5000,
})

export async function findUser(username, password) {
  const { data } = await api.get('/users', { params: { username, password } })
  return data[0] ?? null
}

export function errorMessage(error) {
  if (error.response) {
    return `Ошибка сервера: HTTP ${error.response.status}`
  }

  return 'Не удалось связаться с сервером. Проверьте API.'
}
