<script setup>
import { PASS_GRADE } from '../constants'

defineProps({
  student: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['delete', 'changeGrade'])
</script>

<template>
  <li class="card" :class="student.grade >= PASS_GRADE ? 'passed' : 'failed'">
    <span class="name">{{ student.name }}</span>
    <span class="grade">{{ student.grade }}</span>
    <button @click="emit('changeGrade', { id: student.id, delta: 5 })">+5</button>
    <button @click="emit('changeGrade', { id: student.id, delta: -5 })">-5</button>
    <button class="del" @click="emit('delete', student.id)">Удалить</button>
  </li>
</template>

<style scoped>
.card {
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

button {
  padding: 6px 10px;
  cursor: pointer;
}

.del {
  color: #b03a2e;
}
</style>
