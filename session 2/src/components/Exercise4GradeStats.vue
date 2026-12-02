<script setup>
import { ref, computed } from 'vue'

const PASS_GRADE = 60

const students = ref([
  { id: 1, name: 'Ali', grade: 80 },
  { id: 2, name: 'Sara', grade: 90 },
  { id: 3, name: 'Omar', grade: 55 },
  { id: 4, name: 'Nina', grade: 100 },
])

const empty = computed(() => students.value.length === 0)

const maxGrade = computed(() =>
  empty.value ? '—' : Math.max(...students.value.map((s) => s.grade))
)

const minGrade = computed(() =>
  empty.value ? '—' : Math.min(...students.value.map((s) => s.grade))
)

const average = computed(() => {
  if (empty.value) return 0
  const sum = students.value.reduce((acc, s) => acc + s.grade, 0)
  return sum / students.value.length
})

const passedCount = computed(
  () => students.value.filter((s) => s.grade >= PASS_GRADE).length
)

function changeGrade(student, delta) {
  student.grade = Math.min(100, Math.max(0, student.grade + delta))
}

function removeStudent(id) {
  students.value = students.value.filter((s) => s.id !== id)
}
</script>

<template>
  <div class="stats">
    <div class="summary">
      <span>Максимум: {{ maxGrade }}</span>
      <span>Минимум: {{ minGrade }}</span>
      <span>Средняя: {{ empty ? '—' : average.toFixed(1) }}</span>
      <span>Сдали: {{ passedCount }}</span>
    </div>

    <ul v-if="students.length" class="list">
      <li
        v-for="s in students"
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
    <p v-else class="empty">Список пуст</p>
  </div>
</template>

<style scoped>
.summary {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
  color: #34495e;
}

.list {
  list-style: none;
  padding: 0;
  margin: 0;
  max-width: 520px;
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
  padding: 8px 0;
}

button {
  padding: 6px 10px;
  cursor: pointer;
}

.del {
  color: #b03a2e;
}
</style>
