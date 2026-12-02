export function formatDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ''))

  if (!match) {
    return value ? String(value) : '—'
  }

  const [, year, month, day] = match
  return `${day}.${month}.${year}`
}
