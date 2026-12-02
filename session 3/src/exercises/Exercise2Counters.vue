<script setup>
import { ref, computed } from 'vue'
import CounterButton from '../components/CounterButton.vue'

const apples = ref(0)
const pears = ref(0)

const total = computed(() => apples.value + pears.value)

function setApples(value) {
  apples.value = value
}

function setPears(value) {
  pears.value = value
}
</script>

<template>
  <div class="counters">
    <div class="buttons">
      <CounterButton label="Яблоки" :step="5" @change="setApples" />
      <CounterButton label="Груши" :step="5" @change="setPears" />
    </div>

    <p class="total">Всего: {{ total }}</p>
  </div>
</template>

<style scoped>
.buttons {
  display: flex;
  gap: 10px;
}

.total {
  margin: 12px 0 0;
  font-weight: bold;
  color: #34495e;
}
</style>
