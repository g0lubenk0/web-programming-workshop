import { computed } from 'vue'
import { defineStore } from 'pinia'

import { useLocalStorage } from '../composables/useLocalStorage'
import { MAX_GRADE, PASS_GRADE, RAISE_STEP } from '../constants'

export const useStudentsStore = defineStore('students', () => {

  const students = useLocalStorage('students', [
    { id: 1, name: 'Анна', grade: 80 },
    { id: 2, name: 'Борис', grade: 90 },
    { id: 3, name: 'Вера', grade: 55 },
  ])

  const total = computed(() => students.value.length)

  const average = computed(() => {

    if (total.value === 0) return 0

    const sum = students.value.reduce(
      (acc, student) => acc + Number(student.grade),
      0
    )
    return Math.round(sum / total.value)
  })

  const passedCount = computed(
    () =>
      students.value.filter((student) => Number(student.grade) >= PASS_GRADE)
        .length
  )

  const failedCount = computed(() => total.value - passedCount.value)

  const bestStudent = computed(() => {
    if (students.value.length === 0) return null

    return students.value.reduce((best, student) =>
      Number(student.grade) > Number(best.grade) ? student : best
    )
  })

  function addStudent({ name, grade }) {
    const id =
      students.value.reduce((max, student) => Math.max(max, student.id), 0) + 1

    students.value.push({
      id,
      name: String(name).trim(),
      grade: Number(grade),
    })
  }

  function updateStudent(id, { name, grade }) {
    const student = students.value.find((item) => item.id === id)
    if (!student) return false

    student.name = String(name).trim()
    student.grade = Number(grade)
    return true
  }

  function removeStudent(id) {
    students.value = students.value.filter((student) => student.id !== id)
  }

  function removeStudents(ids) {
    const removeIds = new Set(ids)
    students.value = students.value.filter(
      (student) => !removeIds.has(student.id)
    )
  }

  function raiseGrade(id, step = RAISE_STEP) {
    const student = students.value.find((item) => item.id === id)
    if (!student) return null

    student.grade = Math.min(MAX_GRADE, Number(student.grade) + step)
    return student.grade
  }

  return {
    students,
    total,
    average,
    passedCount,
    failedCount,
    bestStudent,
    addStudent,
    updateStudent,
    removeStudent,
    removeStudents,
    raiseGrade,
  }
})
