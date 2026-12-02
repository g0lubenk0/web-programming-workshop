<script setup>
import { ref } from 'vue'

const count = ref(0)
const step = ref(1)

function increase() {
  if (step.value < 1) {
    step.value = 1
  }

  if (count.value < 20) {
    count.value = count.value + step.value

    if (count.value > 20) {
      count.value = 20
    }
  }
}

function decrease() {
  if (step.value < 1) {
    step.value = 1
  }

  if (count.value > 0) {
    count.value = count.value - step.value

    if (count.value < 0) {
      count.value = 0
    }
  }
}
</script>

<template>
  <div class="counter">
    <p class="value">Счётчик: {{ count }} из 20</p>

    <div class="buttons">
      <button :disabled="count >= 20" @click="increase">Увеличить</button>
      <button :disabled="count <= 0" @click="decrease">Уменьшить</button>
    </div>

    <label class="step">
      Шаг
      <input v-model.number="step" type="number" min="1">
    </label>
  </div>
</template>

<style scoped>
.counter {
  padding: 16px;
  border: 1px solid #ccd;
  border-radius: 10px;
}

.value {
  margin: 0 0 12px;
  font-size: 1.2rem;
}

.buttons {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}

button {
  padding: 6px 14px;
  cursor: pointer;
}

button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.step {
  display: block;
}

.step input {
  width: 80px;
  margin-left: 8px;
  padding: 4px;
}
</style>
