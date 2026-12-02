<script setup>
import { ref, computed } from 'vue'

const PASS_GRADE = 60

const students = ref([
  { id: 1, name: 'Ali', grade: 80 },
  { id: 2, name: 'Sara', grade: 90 },
  { id: 3, name: 'Omar', grade: 55 },
])

let nextId = 4

const newName = ref('')
const newGrade = ref('')
const submitted = ref(false)
const search = ref('')

const errors = computed(() => {
  const list = []

  if (newName.value.trim().length < 2) {
    list.push('Имя: минимум 2 символа')
  }

  const g = newGrade.value
  if (g === '' || g === null || g < 0 || g > 100) {
    list.push('Оценка: число от 0 до 100')
  }

  return list
})

const filteredStudents = computed(() => {
  const query = search.value.trim().toLowerCase()
  return students.value.filter((s) => s.name.toLowerCase().includes(query))
})

const total = computed(() => students.value.length)

const passedCount = computed(
  () => students.value.filter((s) => s.grade >= PASS_GRADE).length
)

const average = computed(() => {
  if (students.value.length === 0) return 0
  const sum = students.value.reduce((acc, s) => acc + s.grade, 0)
  return sum / students.value.length
})

function addStudent() {
  submitted.value = true
  if (errors.value.length > 0) return

  students.value.push({
    id: nextId++,
    name: newName.value.trim(),
    grade: newGrade.value,
  })

  newName.value = ''
  newGrade.value = ''
  submitted.value = false
}

function removeStudent(id) {
  students.value = students.value.filter((s) => s.id !== id)
}

function changeGrade(student, delta) {
  student.grade = Math.min(100, Math.max(0, student.grade + delta))
}
</script>

<template>
  <div class="app">
    <form class="form" @submit.prevent="addStudent">
      <input v-model.trim="newName" placeholder="Имя">
      <input v-model.number="newGrade" type="number" placeholder="Оценка">
      <button type="submit">Добавить</button>
    </form>

    <ul v-if="submitted && errors.length" class="errors">
      <li v-for="e in errors" :key="e">{{ e }}</li>
    </ul>

    <div class="stats">
      <span>Всего: {{ total }}</span>
      <span>Сдали: {{ passedCount }}</span>
      <span>Средний балл: {{ average.toFixed(1) }}</span>
    </div>

    <input v-model="search" class="search" placeholder="Поиск по имени">

    <ul v-if="filteredStudents.length" class="list">
      <li
        v-for="s in filteredStudents"
        :key="s.id"
        :class="{ passed: s.grade >= PASS_GRADE, failed: s.grade < PASS_GRADE }"
      >
        <span class="name">{{ s.name }}</span>
        <span class="grade">{{ s.grade }}</span>
        <button @click="changeGrade(s, 5)">+5</button>
        <button @click="changeGrade(s, -5)">-5</button>
        <button class="del" @click="removeStudent(s.id)">Удалить</button>
      </li>
    </ul>
    <p v-else class="empty">
      {{ students.length === 0 ? 'Список пуст' : 'Ничего не найдено' }}
    </p>
  </div>
</template>

<style scoped>
.app {
  max-width: 560px;
  font-family: sans-serif;
}

.form {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.form input {
  flex: 1;
  padding: 8px;
}

.errors {
  color: #b03a2e;
  background: #fbe9e6;
  padding: 8px 8px 8px 28px;
  border-radius: 6px;
}

.stats {
  display: flex;
  gap: 16px;
  margin: 16px 0;
  color: #34495e;
}

.search {
  width: 100%;
  padding: 8px;
  margin-bottom: 12px;
  box-sizing: border-box;
}

.list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.list li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  margin-bottom: 6px;
  border-radius: 6px;
}

.name {
  flex: 1;
}

.grade {
  min-width: 32px;
  text-align: center;
  font-weight: bold;
}

.passed {
  background: #e6f7ec;
}

.failed {
  background: #fbe9e6;
}

.empty {
  color: #888;
  text-align: center;
  padding: 16px;
}

button {
  padding: 6px 10px;
  cursor: pointer;
}

.del {
  color: #b03a2e;
}
</style>
