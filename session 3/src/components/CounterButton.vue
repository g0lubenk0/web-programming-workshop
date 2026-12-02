<script setup>
import { ref } from 'vue'

const props = defineProps({
  label: {
    type: String,
    default: 'Счётчик',
  },
  step: {
    type: Number,
    default: 1,
  },
})

const emit = defineEmits(['change'])

const count = ref(0)

function increase() {
  count.value += props.step
  emit('change', count.value)
}
</script>

<template>
  <button class="counter" @click="increase">
    <span class="counter-label">{{ label }}: {{ count }}</span>
    <span class="counter-step">шаг {{ step }}</span>
  </button>
</template>

<style scoped>
.counter {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  cursor: pointer;
}

.counter-label {
  font-weight: bold;
}

.counter-step {
  color: #888;
}
</style>
