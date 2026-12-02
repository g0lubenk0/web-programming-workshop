<script setup>
import { ref } from 'vue'

const isDark = ref(false)
</script>

<template>
  <div class="theme">
    <div class="block" :class="{ 'block--dark': isDark }">
      Этот блок меняет оформление при переключении режима.
    </div>

    <button @click="isDark = !isDark">
      {{ isDark ? 'Включить светлый режим' : 'Включить тёмный режим' }}
    </button>
  </div>
</template>

<style scoped>
.block {
  padding: 20px;
  border: 1px solid #ccd;
  border-radius: 10px;
  background: #fff;
  color: #1f2430;
}

.block--dark {
  border-color: #0b1220;
  background: #141c2b;
  color: #e8edf7;
}

button {
  margin-top: 12px;
  padding: 6px 14px;
  cursor: pointer;
}
</style>
