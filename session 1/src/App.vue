<script setup>
import StudentCard from './components/StudentCard.vue'
import Exercise1Hello from './components/Exercise1Hello.vue'
import Exercise2Counter from './components/Exercise2Counter.vue'
import Exercise3Username from './components/Exercise3Username.vue'
import Exercise4Theme from './components/Exercise4Theme.vue'
</script>

<template>
  <div class="app">
    <h1>Занятие 1. Итоговый проект и упражнения</h1>

    <h2>Итоговый проект. Карточка студента</h2>
    <StudentCard />

    <h2>Упражнение 1. Hello Vue</h2>
    <Exercise1Hello />

    <h2>Упражнение 2. Счётчик с границами и шагом</h2>
    <Exercise2Counter />

    <h2>Упражнение 3. Имя пользователя в реальном времени</h2>
    <Exercise3Username />

    <h2>Упражнение 4. Блок, меняющий вид</h2>
    <Exercise4Theme />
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
