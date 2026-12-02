<script setup>

defineProps({
  todo: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['toggle', 'remove'])
</script>

<template>
  <li class="todo-item" :class="{ done: todo.done }">
    <label class="check">
      <input
        type="checkbox"
        :checked="todo.done"
        @change="emit('toggle', todo.id)"
      >
      <span class="title">{{ todo.title }}</span>
    </label>

    <button class="del" @click="emit('remove', todo.id)">Удалить</button>
  </li>
</template>

<style scoped>
.todo-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  margin-bottom: 6px;
  border: 1px solid #e2e6ef;
  border-radius: 6px;
}

.check {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  cursor: pointer;
}

.title {
  flex: 1;
}

.done .title {
  color: #888;
  text-decoration: line-through;
}

button {
  padding: 6px 10px;
  cursor: pointer;
}

.del {
  color: #b03a2e;
}
</style>
