<script setup>
import { ref } from 'vue'

const grade = ref(75)
</script>

<template>
  <div class="grade">
    <label class="field">
      Оценка
      <input v-model.number="grade" type="number" placeholder="0–100">
    </label>

    <p v-if="grade === '' || grade === null || grade < 0 || grade > 100" class="status error">
      Ошибка: число от 0 до 100
    </p>
    <p v-else-if="grade >= 90" class="status excellent">Отлично</p>
    <p v-else-if="grade >= 75" class="status good">Хорошо</p>
    <p v-else-if="grade >= 60" class="status satisfactory">Удовлетворительно</p>
    <p v-else class="status failed">Не сдал</p>
  </div>
</template>

<style scoped>
.field {
  display: block;
  max-width: 220px;
}

.field input {
  display: block;
  width: 100%;
  padding: 8px;
  margin-top: 4px;
  box-sizing: border-box;
}

.status {
  display: inline-block;
  margin: 12px 0 0;
  padding: 8px 12px;
  border-radius: 6px;
  font-weight: bold;
}

.excellent {
  background: #e6f7ec;
  color: #146645;
}

.good {
  background: #eaf3fb;
  color: #1f5f99;
}

.satisfactory {
  background: #fdf4e0;
  color: #8a6100;
}

.failed,
.error {
  background: #fbe9e6;
  color: #b03a2e;
}
</style>
