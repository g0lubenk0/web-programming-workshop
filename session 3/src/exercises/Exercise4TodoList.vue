<script setup>
import { ref, computed } from 'vue'
import TodoItem from '../components/TodoItem.vue'
import { useLocalStorage } from '../composables/useLocalStorage'

const todos = useLocalStorage('session-3-todos', [
  { id: 1, title: 'Прочитать раздел про props', done: true },
  { id: 2, title: 'Разбить App.vue на компоненты', done: false },
  { id: 3, title: 'Сделать упражнения 1-4', done: false },
])

const newTitle = ref('')
const error = ref('')

const remaining = computed(() => todos.value.filter((t) => !t.done).length)
const doneCount = computed(() => todos.value.filter((t) => t.done).length)

function addTodo() {
  const title = newTitle.value.trim()
  if (!title) {
    error.value = 'Введите название задачи'
    return
  }

  const nextId = todos.value.reduce((max, t) => Math.max(max, t.id), 0) + 1
  todos.value.push({ id: nextId, title, done: false })

  newTitle.value = ''
  error.value = ''
}

function toggleTodo(id) {
  const todo = todos.value.find((t) => t.id === id)
  if (todo) {
    todo.done = !todo.done
  }
}

function removeTodo(id) {
  todos.value = todos.value.filter((t) => t.id !== id)
}

function clearDone() {
  todos.value = todos.value.filter((t) => !t.done)
}
</script>

<template>
  <div class="todos">
    <form class="form" @submit.prevent="addTodo">
      <input v-model.trim="newTitle" placeholder="Новая задача">
      <button type="submit">Добавить</button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>

    <p class="count">Осталось: {{ remaining }}</p>

    <button v-if="doneCount > 0" class="clear" @click="clearDone">
      Очистить выполненные ({{ doneCount }})
    </button>

    <ul v-if="todos.length" class="list">
      <TodoItem
        v-for="todo in todos"
        :key="todo.id"
        :todo="todo"
        @toggle="toggleTodo"
        @remove="removeTodo"
      />
    </ul>
    <p v-else class="empty">Задач нет, добавьте первую.</p>
  </div>
</template>

<style scoped>
.form {
  display: flex;
  gap: 8px;
}

.form input {
  flex: 1;
  max-width: 320px;
  padding: 8px;
}

button {
  padding: 6px 10px;
  cursor: pointer;
}

.error {
  margin: 8px 0 0;
  color: #b03a2e;
}

.count {
  margin: 12px 0;
  color: #34495e;
}

.clear {
  margin-bottom: 12px;
  color: #b03a2e;
}

.list {
  list-style: none;
  padding: 0;
  margin: 0;
  max-width: 420px;
}

.empty {
  color: #888;
  padding: 8px 0;
}
</style>
