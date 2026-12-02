import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
  timeout: 5000,
})

export async function getBooks() {
  const { data } = await api.get('/books')
  return data
}

export async function getBook(id) {
  const { data } = await api.get(`/books/${id}`)
  return data
}

export async function createBook(book) {
  const { data } = await api.post('/books', book)
  return data
}

export async function patchBook(id, changes) {
  const { data } = await api.patch(`/books/${id}`, changes)
  return data
}

export async function deleteBook(id) {
  await api.delete(`/books/${id}`)
}

export function errorMessage(error) {
  if (error.response) {
    return `Ошибка сервера: HTTP ${error.response.status}`
  }

  return 'Не удалось связаться с сервером. Проверьте, запущен ли JSON Server.'
}
