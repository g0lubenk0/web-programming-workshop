<script setup>
import { ref, computed } from 'vue'

const items = ref([
  { id: 1, title: 'Молоко' },
  { id: 2, title: 'Хлеб' },
])

const newTitle = ref('')
const error = ref('')
let nextId = 3

const count = computed(() => items.value.length)

function addItem() {
  const title = newTitle.value.trim()

  if (title.length === 0) {
    error.value = 'Введите название покупки'
    return
  }

  items.value.push({ id: nextId++, title })
  newTitle.value = ''
  error.value = ''
}

function removeItem(id) {
  items.value = items.value.filter((item) => item.id !== id)
}
</script>

<template>
  <div class="shopping">
    <form class="form" @submit.prevent="addItem">
      <input v-model="newTitle" placeholder="Что купить">
      <button type="submit">Добавить</button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>

    <p class="count">Покупок в списке: {{ count }}</p>

    <ul v-if="items.length" class="list">
      <li v-for="item in items" :key="item.id">
        <span class="title">{{ item.title }}</span>
        <button class="del" @click="removeItem(item.id)">Удалить</button>
      </li>
    </ul>
    <p v-else class="empty">Список пуст</p>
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

.error {
  margin: 8px 0 0;
  color: #b03a2e;
}

.count {
  margin: 12px 0;
  color: #34495e;
}

.list {
  list-style: none;
  padding: 0;
  margin: 0;
  max-width: 420px;
}

.list li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  margin-bottom: 6px;
  border: 1px solid #e2e6ef;
  border-radius: 6px;
}

.title {
  flex: 1;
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
