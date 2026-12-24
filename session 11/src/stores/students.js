import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { MAX_GRADE, PASS_GRADE, RAISE_STEP } from '../constants'
import {
  createStudent,
  deleteStudent,
  getStudents,
  patchStudent,
} from '../api/students.js'
import { apiErrorMessage } from '../api/index.js'

export const useStudentsStore = defineStore('students', () => {
  const students = ref([])

  const loading = ref(false)
  const saving = ref(false)

  const loaded = ref(false)

  const error = ref('')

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

  const busy = computed(() => loading.value || saving.value)

  async function loadStudents() {
    if (busy.value) return false

    loading.value = true
    error.value = ''

    try {
      students.value = await getStudents()
      loaded.value = true
      return true
    } catch (e) {
      error.value = apiErrorMessage(e)
      return false
    } finally {
      loading.value = false
    }
  }

  async function mutate(task) {
    if (busy.value || !loaded.value) return false

    saving.value = true
    error.value = ''

    try {
      await task()
      return true
    } catch (e) {
      error.value = apiErrorMessage(e)
      return false
    } finally {
      saving.value = false
    }
  }

  function addStudent(student) {
    return mutate(async () => {
      const created = await createStudent(student)
      students.value.push(created)
    })
  }

  function updateStudent(id, student) {
    return mutate(async () => {
      const updated = await patchStudent(id, student)
      students.value = students.value.map((item) =>
        item.id === id ? updated : item
      )
    })
  }

  function removeStudent(id) {
    return removeStudents([id])
  }

  function removeStudents(ids) {
    return mutate(async () => {
      for (const id of ids) {
        await deleteStudent(id)
        students.value = students.value.filter((student) => student.id !== id)
      }
    })
  }

  async function raiseGrade(id, step = RAISE_STEP) {
    const student = students.value.find((item) => item.id === id)
    if (!student) return { status: 'not-found', grade: null }

    const before = Number(student.grade)
    const after = Math.min(MAX_GRADE, before + step)

    if (after === before) return { status: 'max', grade: before }

    const ok = await updateStudent(id, { grade: after })
    return { status: ok ? 'ok' : 'error', grade: after }
  }

  return {
    students,
    loading,
    saving,
    loaded,
    error,
    busy,
    total,
    average,
    passedCount,
    failedCount,
    bestStudent,
    loadStudents,
    addStudent,
    updateStudent,
    removeStudent,
    removeStudents,
    raiseGrade,
  }
})
