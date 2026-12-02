<script setup>

defineProps({
  name: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    default: 18,
  },
  role: {
    type: String,
    default: 'Студент',
  },
})
</script>

<template>
  <div class="greeting-card">
    <h3 class="greeting-name">Привет, {{ name }}!</h3>
    <p class="greeting-meta">{{ role }} · возраст: {{ age }}</p>
  </div>
</template>

<style scoped>
.greeting-card {
  flex: 1;
  padding: 16px;
  border: 1px solid #ccd;
  border-radius: 10px;
}

.greeting-name {
  margin: 0 0 8px;
  font-size: 1.15rem;
}

.greeting-meta {
  margin: 0;
  color: #4a5f69;
}
</style>
