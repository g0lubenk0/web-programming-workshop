import { PASS_GRADE } from '../constants'
import { students } from '../data/students'

export function findStudent(id) {
  return students.find((student) => student.id === Number(id)) ?? null
}

export function studentStatus(grade) {
  return Number(grade) >= PASS_GRADE ? 'Сдал' : 'Не сдал'
}

export function studentNeighbours(id) {
  const index = students.findIndex((student) => student.id === Number(id))

  if (index === -1) {
    return { prev: null, next: null, index: -1, total: students.length }
  }

  return {
    prev: students[index - 1] ?? null,
    next: students[index + 1] ?? null,
    index,
    total: students.length,
  }
}
