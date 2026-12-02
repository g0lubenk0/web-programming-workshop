import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { DUE_SOON_DAYS } from '../constants'
import { isDueSoon, isOverdue, STATUS } from '../composables/useBookStatus'
import {
  getBooks,
  getBook,
  createBook,
  patchBook,
  deleteBook,
  errorMessage,
} from '../services/booksApi'

export const useBooksStore = defineStore('books', () => {
  const books = ref([])

  const loading = ref(false)
  const saving = ref(false)

  const loaded = ref(false)

  const error = ref('')

  const total = computed(() => books.value.length)

  const statusCounts = computed(() => {
    const counts = {
      [STATUS.available]: 0,
      [STATUS.issued]: 0,
      [STATUS.overdue]: 0,
    }

    for (const book of books.value) {
      if (book.issued) counts[STATUS.issued] += 1
      else counts[STATUS.available] += 1

      if (isOverdue(book)) counts[STATUS.overdue] += 1
    }

    return counts
  })

  const availableCount = computed(() => statusCounts.value[STATUS.available])
  const issuedCount = computed(() => statusCounts.value[STATUS.issued])
  const overdueCount = computed(() => statusCounts.value[STATUS.overdue])

  const hasOverdue = computed(() => overdueCount.value > 0)

  const averageRating = computed(() => {
    const rated = books.value.filter((book) => Number(book.rating) > 0)
    if (rated.length === 0) return 0

    const sum = rated.reduce((acc, book) => acc + Number(book.rating), 0)
    return Math.round((sum / rated.length) * 10) / 10
  })

  const overdueBooks = computed(() =>
    books.value
      .filter((book) => isOverdue(book))
      .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)))
  )

  const dueSoonBooks = computed(() =>
    books.value
      .filter((book) => isDueSoon(book, DUE_SOON_DAYS))
      .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)))
  )

  const topRated = computed(() =>
    [...books.value]
      .filter((book) => Number(book.rating) > 0)
      .sort(
        (a, b) =>
          Number(b.rating) - Number(a.rating) ||
          String(a.title).localeCompare(String(b.title), 'ru')
      )
      .slice(0, 5)
  )

  const genreStats = computed(() => {
    const map = new Map()

    for (const book of books.value) {
      const genre = book.genre || 'Без жанра'
      const item = map.get(genre) ?? {
        genre,
        total: 0,
        issued: 0,
        overdue: 0,
      }

      item.total += 1
      if (book.issued) item.issued += 1
      if (isOverdue(book)) item.overdue += 1

      map.set(genre, item)
    }

    return [...map.values()].sort(
      (a, b) => b.total - a.total || a.genre.localeCompare(b.genre, 'ru')
    )
  })

  const busy = computed(() => loading.value || saving.value)

  async function loadBooks() {
    if (busy.value) return false

    loading.value = true
    error.value = ''

    try {
      books.value = await getBooks()
      loaded.value = true
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      loading.value = false
    }
  }

  async function refreshBook(id) {
    if (busy.value) return false

    loading.value = true
    error.value = ''

    try {
      const fresh = await getBook(id)
      const index = books.value.findIndex((book) => book.id === id)

      if (index === -1) books.value.push(fresh)
      else books.value.splice(index, 1, fresh)

      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      loading.value = false
    }
  }

  async function mutate(task) {
    if (busy.value || !loaded.value) return null

    saving.value = true
    error.value = ''

    try {
      return await task()
    } catch (e) {
      error.value = errorMessage(e)
      return null
    } finally {
      saving.value = false
    }
  }

  function addBook(payload) {
    return mutate(async () => {
      const created = await createBook(payload)
      books.value.push(created)
      return created
    })
  }

  function updateBook(id, changes) {
    return mutate(async () => {
      const updated = await patchBook(id, changes)
      books.value = books.value.map((book) =>
        book.id === id ? updated : book
      )
      return updated
    })
  }

  function issueBook(id, { borrower, dueDate }) {
    return updateBook(id, {
      issued: true,
      borrower,
      dueDate,
    })
  }

  function returnBook(id) {
    return updateBook(id, {
      issued: false,
      borrower: null,
      dueDate: null,
    })
  }

  function setRating(id, rating) {
    return updateBook(id, { rating: Number(rating) })
  }

  function removeBook(id) {
    return removeBooks([id])
  }

  function removeBooks(ids) {
    return mutate(async () => {
      for (const id of ids) {
        await deleteBook(id)
        books.value = books.value.filter((book) => book.id !== id)
      }

      return true
    })
  }

  return {
    books,
    loading,
    saving,
    loaded,
    error,
    busy,
    total,
    statusCounts,
    availableCount,
    issuedCount,
    overdueCount,
    hasOverdue,
    averageRating,
    overdueBooks,
    dueSoonBooks,
    topRated,
    genreStats,
    loadBooks,
    refreshBook,
    addBook,
    updateBook,
    issueBook,
    returnBook,
    setRating,
    removeBook,
    removeBooks,
  }
})
