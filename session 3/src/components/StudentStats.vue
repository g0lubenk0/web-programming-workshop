<script setup>
import { computed } from 'vue'
import { PASS_GRADE } from '../constants'

const props = defineProps({
  students: {
    type: Array,
    required: true,
  },
})

const total = computed(() => props.students.length)

const passedCount = computed(
  () => props.students.filter((s) => s.grade >= PASS_GRADE).length
)

const average = computed(() => {
  if (props.students.length === 0) return 0
  const sum = props.students.reduce((acc, s) => acc + s.grade, 0)
  return sum / props.students.length
})
</script>

<template>
  <div class="stats">
    <span>Всего: {{ total }}</span>
    <span>Сдали: {{ passedCount }}</span>
    <span>Средний балл: {{ average.toFixed(1) }}</span>
  </div>
</template>

<style scoped>
.stats {
  display: flex;
  gap: 16px;
  margin: 16px 0;
  color: #34495e;
}
</style>
