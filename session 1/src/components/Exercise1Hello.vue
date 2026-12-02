<script setup>
import { ref } from 'vue'

const studentName = ref('Голубев Артем')
const university = ref('НИТУ МИСИС')
const course = ref('Веб-разработчик')
const year = ref('2 курс')

const titleChanged = ref(false)
</script>

<template>
  <div class="hello">
    <h3>{{ titleChanged ? 'Заголовок изменён' : 'Привет, я ' + studentName }}</h3>

    <p>{{ university }}, {{ year }}, программа «{{ course }}»</p>

    <button :disabled="titleChanged" @click="titleChanged = true">Изменить заголовок</button>
  </div>
</template>

<style scoped>
.hello {
  padding: 16px;
  border: 1px solid #ccd;
  border-radius: 10px;
}

.hello h3 {
  margin: 0 0 8px;
}

.hello p {
  margin: 0 0 12px;
  color: #555;
}

button {
  padding: 6px 14px;
  cursor: pointer;
}

button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
