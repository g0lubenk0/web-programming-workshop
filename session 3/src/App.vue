<script setup>
import { ref, computed } from 'vue'

import AppPanel from './components/AppPanel.vue'
import StudentForm from './components/StudentForm.vue'
import StudentStats from './components/StudentStats.vue'
import SearchBox from './components/SearchBox.vue'
import StudentList from './components/StudentList.vue'

import { useLocalStorage } from './composables/useLocalStorage'

import Exercise1Greeting from './exercises/Exercise1Greeting.vue'
import Exercise2Counters from './exercises/Exercise2Counters.vue'
import Exercise3InfoBoxes from './exercises/Exercise3InfoBoxes.vue'
import Exercise4TodoList from './exercises/Exercise4TodoList.vue'

const students = useLocalStorage('students', [
  { id: 1, name: 'Анна', grade: 80 },
  { id: 2, name: 'Борис', grade: 90 },
  { id: 3, name: 'Виктор', grade: 55 },
])

const search = ref('')

const filteredStudents = computed(() => {
  const query = search.value.trim().toLowerCase()
  return students.value.filter((s) => s.name.toLowerCase().includes(query))
})

function addStudent({ name, grade }) {
  const nextId = students.value.reduce((max, s) => Math.max(max, s.id), 0) + 1
  students.value.push({ id: nextId, name, grade })
}

function removeStudent(id) {
  students.value = students.value.filter((s) => s.id !== id)
}

function changeGrade({ id, delta }) {
  const student = students.value.find((s) => s.id === id)
  if (student) {
    student.grade = Math.min(100, Math.max(0, student.grade + delta))
  }
}
</script>

<template>
  <div class="app">
    <h1>Занятие 3. Итоговый проект и упражнения</h1>

    <h2>Итоговый проект. Student Management System</h2>

    <div class="project">
      <AppPanel>
        <template #header>Новый студент</template>

        <StudentForm @add="addStudent" />

        <template #footer>
          Список хранится в localStorage: обновите страницу, студенты останутся.
        </template>
      </AppPanel>

      <StudentStats :students="students" />

      <SearchBox v-model="search" />

      <StudentList
        :students="filteredStudents"
        :total="students.length"
        @delete="removeStudent"
        @change-grade="changeGrade"
      />
    </div>

    <h2>Упражнение 1. Карточка приветствия</h2>
    <Exercise1Greeting />

    <h2>Упражнение 2. Счётчики с событием</h2>
    <Exercise2Counters />

    <h2>Упражнение 3. Блок со слотами</h2>
    <Exercise3InfoBoxes />

    <h2>Упражнение 4. Список задач из компонентов</h2>
    <Exercise4TodoList />
  </div>
</template>

<style scoped>
.app {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px;
}

h1 {
  font-size: 1.5rem;
}

h2 {
  margin: 32px 0 12px;
  padding-bottom: 6px;
  border-bottom: 1px solid #e2e6ef;
  font-size: 1.15rem;
}

.project {
  max-width: 560px;
}
</style>
