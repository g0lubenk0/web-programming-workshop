<script setup>
import { ref } from 'vue'

const username = ref('')

function register() {
  alert('Регистрация: ' + username.value)
}
</script>

<template>
  <div class="login">
    <label class="field">
      Имя пользователя
      <input v-model="username" placeholder="Например, Артём">
    </label>

    <p class="greeting">
      {{ username ? 'Привет, ' + username + '!' : 'Введите имя' }}
    </p>

    <p class="chars">
      Символов:
      <span :class="{ red: username.length >= 12 }">{{ username.length }}</span>
    </p>

    <button :disabled="username.length < 4" @click="register">Регистрация</button>
  </div>
</template>

<style scoped>
.login {
  padding: 16px;
  border: 1px solid #ccd;
  border-radius: 10px;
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
  margin: 0 0 8px;
  color: #146645;
  min-height: 1.6em;
}

.chars {
  margin: 0 0 12px;
}

.red {
  color: #d92d20;
  font-weight: bold;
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
