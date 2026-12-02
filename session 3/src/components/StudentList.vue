<script setup>
import StudentCard from './StudentCard.vue'

defineProps({
  students: {
    type: Array,
    required: true,
  },
  total: {
    type: Number,
    default: 0,
  },
})

defineEmits(['delete', 'changeGrade'])
</script>

<template>
  <ul v-if="students.length" class="list">
    <StudentCard
      v-for="s in students"
      :key="s.id"
      :student="s"
      @delete="$emit('delete', $event)"
      @change-grade="$emit('changeGrade', $event)"
    />
  </ul>

  <p v-else class="empty">
    {{ total === 0 ? 'Список пуст' : 'Ничего не найдено' }}
  </p>
</template>

<style scoped>
.list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.empty {
  color: #888;
  text-align: center;
  padding: 16px;
}
</style>
