import { DUE_SOON_DAYS, RATING_MAX } from '../constants'

export const STATUS = {
  available: 'available',
  issued: 'issued',
  overdue: 'overdue',
}

export const STATUS_META = {
  [STATUS.available]: {
    label: 'В фонде',
    color: 'green-1',
    textColor: 'positive',
    icon: 'check_circle',
    hint: 'Книгу можно выдать читателю',
  },
  [STATUS.issued]: {
    label: 'На руках',
    color: 'blue-1',
    textColor: 'primary',
    icon: 'menu_book',
    hint: 'Книга у читателя, но срок ещё не вышел',
  },
  [STATUS.overdue]: {
    label: 'Просрочена',
    color: 'red-1',
    textColor: 'negative',
    icon: 'error',
    hint: 'Срок возврата прошёл, книгу нужно вернуть',
  },
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

function toIsoDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isoToday() {
  return toIsoDate(new Date())
}

export function addDays(iso, days) {
  const [year, month, day] = String(iso).split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + days)
  return toIsoDate(date)
}

export function formatDate(iso) {
  if (!iso) return '—'

  const [year, month, day] = String(iso).split('-')
  if (!year || !month || !day) return String(iso)

  return `${day}.${month}.${year}`
}

export function daysUntil(iso) {
  if (!iso) return null

  const [year, month, day] = String(iso).split('-').map(Number)
  const target = new Date(year, month - 1, day)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return Math.round((target.getTime() - today.getTime()) / MS_PER_DAY)
}

export function plural(number, one, few, many) {
  const value = Math.abs(Number(number))
  const mod10 = value % 10
  const mod100 = value % 100

  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

export function isIssued(book) {
  return Boolean(book && book.issued)
}

export function isOverdue(book) {
  if (!isIssued(book) || !book.dueDate) return false
  return String(book.dueDate) < isoToday()
}

export function isDueSoon(book, days = DUE_SOON_DAYS) {
  if (!isIssued(book) || isOverdue(book)) return false

  const left = daysUntil(book.dueDate)
  return left !== null && left >= 0 && left <= days
}

export function statusOf(book) {
  if (isOverdue(book)) return STATUS.overdue
  if (isIssued(book)) return STATUS.issued
  return STATUS.available
}

export function statusMeta(book) {
  return STATUS_META[statusOf(book)]
}

export function dueLabel(book) {
  const status = statusOf(book)

  if (status === STATUS.available) return 'В фонде'

  const left = daysUntil(book.dueDate)

  if (status === STATUS.overdue) {
    const days = Math.abs(left ?? 0)
    return `Просрочена на ${days} ${plural(days, 'день', 'дня', 'дней')}`
  }

  if (left === null) return 'На руках'
  if (left === 0) return 'Вернуть сегодня'
  if (left === 1) return 'Вернуть завтра'

  return `Вернуть через ${left} ${plural(left, 'день', 'дня', 'дней')}`
}

export function ratingLabel(rating) {
  const value = Number(rating) || 0

  if (value >= RATING_MAX) return 'Выдающаяся'
  if (value >= 4) return 'Хорошая'
  if (value >= 3) return 'Обычная'
  if (value >= 1) return 'Слабая'
  return 'Без оценки'
}

export function useBookStatus() {
  return {
    STATUS,
    STATUS_META,
    statusOf,
    statusMeta,
    dueLabel,
    ratingLabel,
    isIssued,
    isOverdue,
    isDueSoon,
    daysUntil,
    formatDate,
    isoToday,
    addDays,
    plural,
  }
}
