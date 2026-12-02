<script setup>
import { ref, computed } from 'vue'

const courses = ref([
  { id: 1, title: 'Vue 3 с нуля', category: 'Программирование' },
  { id: 2, title: 'JavaScript для начинающих', category: 'Программирование' },
  { id: 3, title: 'Алгоритмы и структуры данных', category: 'Программирование' },
  { id: 4, title: 'UX-дизайн интерфейсов', category: 'Дизайн' },
  { id: 5, title: 'Figma с нуля', category: 'Дизайн' },
  { id: 6, title: 'SQL и базы данных', category: 'Данные' },
  { id: 7, title: 'Анализ данных на Python', category: 'Данные' },
])

const categories = ['Программирование', 'Дизайн', 'Данные']

const search = ref('')
const category = ref('')

const filteredCourses = computed(() => {
  const query = search.value.trim().toLowerCase()

  return courses.value.filter((course) => {
    const matchesTitle = course.title.toLowerCase().includes(query)
    const matchesCategory = category.value === '' || course.category === category.value
    return matchesTitle && matchesCategory
  })
})
</script>

<template>
  <div class="catalog">
    <div class="filters">
      <input v-model="search" placeholder="Поиск по названию">
      <select v-model="category">
        <option value="">Все</option>
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <p class="count">Найдено курсов: {{ filteredCourses.length }}</p>

    <ul v-if="filteredCourses.length" class="list">
      <li v-for="course in filteredCourses" :key="course.id">
        <span class="title">{{ course.title }}</span>
        <span class="tag">{{ course.category }}</span>
      </li>
    </ul>
    <p v-else class="empty">Ничего не найдено</p>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  gap: 8px;
}

.filters input {
  flex: 1;
  max-width: 320px;
  padding: 8px;
}

.filters select {
  padding: 8px;
}

.count {
  margin: 12px 0;
  color: #34495e;
}

.list {
  list-style: none;
  padding: 0;
  margin: 0;
  max-width: 460px;
}

.list li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  margin-bottom: 6px;
  border: 1px solid #e2e6ef;
  border-radius: 6px;
}

.title {
  flex: 1;
}

.tag {
  padding: 2px 8px;
  border-radius: 10px;
  background: #eaf3fb;
  color: #1f5f99;
  font-size: 0.85rem;
}

.empty {
  color: #888;
  padding: 8px 0;
}
</style>
