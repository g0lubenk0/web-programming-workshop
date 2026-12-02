<script setup>
import GreetingCard from '../components/GreetingCard.vue'

const people = [
  { id: 1, name: 'Анна', age: 20, role: 'Студент' },
  { id: 2, name: 'Мария', age: 22, role: 'Староста' },
  { id: 3, name: 'Олег' },
]
</script>

<template>
  <div class="greeting">
    <div class="cards">
      <GreetingCard
        v-for="p in people"
        :key="p.id"
        :name="p.name"
        :age="p.age"
        :role="p.role"
      />
    </div>

    <p class="hint">
      У Олега не переданы age и role, поэтому в карточке видны значения
      по умолчанию: 18 и «Студент».
    </p>
  </div>
</template>

<style scoped>
.cards {
  display: flex;
  gap: 12px;
}

.hint {
  margin: 12px 0 0;
  color: #4a5f69;
  font-size: 0.9rem;
}
</style>
