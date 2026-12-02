<script setup>
import { ref, computed, onMounted } from 'vue'

const emit = defineEmits(['add'])

const nameInput = ref(null)
const newName = ref('')
const newGrade = ref('')
const submitted = ref(false)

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

function submit() {
  submitted.value = true
  if (errors.value.length > 0) return

  emit('add', { name: newName.value.trim(), grade: newGrade.value })

  newName.value = ''
  newGrade.value = ''
  submitted.value = false
  nameInput.value.focus()
}

onMounted(() => {
  nameInput.value.focus()
})
</script>

<template>
  <form class="form" @submit.prevent="submit">
    <div class="row">
      <input ref="nameInput" v-model.trim="newName" placeholder="Имя">
      <input v-model.number="newGrade" type="number" placeholder="Оценка">
      <button type="submit">Добавить</button>
    </div>

    <ul v-if="submitted && errors.length" class="errors">
      <li v-for="e in errors" :key="e">{{ e }}</li>
    </ul>
  </form>
</template>

<style scoped>
.row {
  display: flex;
  gap: 8px;
}

.row input {
  flex: 1;
  padding: 8px;
}

button {
  padding: 6px 10px;
  cursor: pointer;
}

.errors {
  margin: 8px 0 0;
  padding: 8px 8px 8px 28px;
  color: #b03a2e;
  background: #fbe9e6;
  border-radius: 6px;
}
</style>
