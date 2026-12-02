<script setup>
import { ref } from 'vue'

const username = ref('')
const points = ref(0)
const notify = ref(false)
const docsUrl = ref('https://vuejs.org')

const MAX_POINTS = 10

function addPoint() {
  if (points.value < MAX_POINTS) {
    points.value++
  }
}

function removePoint() {
  if (points.value > 0) {
    points.value--
  }
}

function reset() {
  username.value = ''
  points.value = 0
  notify.value = false
}

function save() {
  alert('Данные сохранены: ' + username.value)
}
</script>

<template>
  <div class="card">
    <h3>Карточка студента</h3>

    <label class="field">
      Имя
      <input v-model.trim="username" placeholder="Например, Анна">
    </label>

    <p class="greeting">
      {{ username ? 'Привет, ' + username : 'Введите имя, чтобы начать' }}
    </p>

    <div class="points">
      <button :disabled="points === 0" @click="removePoint">-</button>
      <span :class="{ full: points === MAX_POINTS, empty: points === 0 }">
        {{ points }} / {{ MAX_POINTS }}
      </span>
      <button :disabled="points === MAX_POINTS" @click="addPoint">+</button>
    </div>

    <label class="check">
      <input type="checkbox" v-model="notify">
      Уведомления: {{ notify ? 'включены' : 'выключены' }}
    </label>

    <div class="actions">
      <button :disabled="username.length < 3" @click="save">Сохранить</button>
      <button class="secondary" @click="reset">Сбросить</button>
    </div>

    <a :href="docsUrl" target="_blank">Официальная документация Vue</a>
  </div>
</template>

<style scoped>
.card {
  max-width: 380px;
  margin: 0 auto;
  padding: 24px;
  border: 1px solid #ccd;
  border-radius: 10px;
  font-family: sans-serif;
}

.card h3 {
  margin: 0 0 16px;
  font-size: 1.15rem;
}

.field {
  display: block;
  margin-bottom: 12px;
}

.field input {
  display: block;
  width: 100%;
  padding: 8px;
  margin-top: 4px;
  box-sizing: border-box;
}

.greeting {
  color: #146645;
  min-height: 1.6em;
}

.points {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 16px 0;
}

.points span {
  min-width: 70px;
  text-align: center;
  font-size: 1.3rem;
}

.full {
  color: #b03a2e;
  font-weight: bold;
}

.empty {
  color: #888;
}

.check {
  display: block;
  margin-bottom: 16px;
}

.actions {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

button {
  padding: 6px 14px;
  cursor: pointer;
}

button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.secondary {
  background: #eee;
}
</style>
