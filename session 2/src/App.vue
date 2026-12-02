<script setup>
import StudentManager from './components/StudentManager.vue'
import Exercise1Grade from './components/Exercise1Grade.vue'
import Exercise2ShoppingList from './components/Exercise2ShoppingList.vue'
import Exercise3Courses from './components/Exercise3Courses.vue'
import Exercise4GradeStats from './components/Exercise4GradeStats.vue'
</script>

<template>
  <div class="app">
    <h1>Занятие 2. Итоговый проект и упражнения</h1>

    <h2>Итоговый проект. Student Management System</h2>
    <StudentManager />

    <h2>Упражнение 1. Оценка словами</h2>
    <Exercise1Grade />

    <h2>Упражнение 2. Список покупок</h2>
    <Exercise2ShoppingList />

    <h2>Упражнение 3. Каталог курсов</h2>
    <Exercise3Courses />

    <h2>Упражнение 4. Статистика оценок</h2>
    <Exercise4GradeStats />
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
</style>
