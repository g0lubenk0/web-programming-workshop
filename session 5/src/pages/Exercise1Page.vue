<script setup>
import { ref } from 'vue'

import { PASS_GRADE } from '../constants'
import { formatDate } from '../utils/date'

const rows = ref([
  { id: 1, name: 'Анна', group: 'МИСТ-25-1', grade: 80, addedAt: '2026-09-01' },
  { id: 2, name: 'Борис', group: 'МИСТ-25-2', grade: 90, addedAt: '2026-09-03' },
  { id: 3, name: 'Вера', group: 'МИСТ-25-1', grade: 55, addedAt: '2026-09-08' },
  { id: 4, name: 'Глеб', group: 'МИСТ-25-3', grade: 72, addedAt: '2026-09-15' },
  { id: 5, name: 'Дина', group: 'МИСТ-25-2', grade: 64, addedAt: '2026-09-22' },
])

const columns = [
  {
    name: 'name',
    label: 'Имя',
    field: 'name',
    align: 'left',
    sortable: true,
  },
  {
    name: 'group',
    label: 'Группа',
    field: 'group',
    align: 'left',
    sortable: true,
  },
  {
    name: 'grade',
    label: 'Оценка',
    field: 'grade',
    align: 'center',
    sortable: true,
  },
  {
    name: 'status',
    label: 'Статус',
    field: (row) => (row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал'),
    align: 'center',
  },
  {
    name: 'addedAt',
    label: 'Добавлен',
    field: 'addedAt',
    align: 'center',
    sortable: true,

    format: (val) => formatDate(val),
  },
]

const filter = ref('')

const pagination = ref({
  sortBy: 'grade',
  descending: true,
  page: 1,
  rowsPerPage: 10,
})
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-xs">Группы и даты</h1>
      <div class="text-subtitle2 text-grey-7 q-mb-md">
        Упражнение 1: колонки «Группа» и «Добавлен», сортировка по оценке
        по убыванию
      </div>

      <q-table
        class="exercise-table"
        title="Студенты"
        :rows="rows"
        :columns="columns"
        row-key="id"
        :filter="filter"
        v-model:pagination="pagination"
        :rows-per-page-options="[5, 10, 20]"
        no-data-label="Студентов нет"
        no-results-label="Ничего не найдено"
        flat
        bordered
      >
        <template #top-right>
          <q-input
            v-model="filter"
            class="filter-input"
            dense
            outlined
            debounce="300"
            placeholder="Поиск"
          >
            <template #append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>

        <template #body-cell-grade="props">
          <q-td :props="props">
            <q-badge
              class="grade-badge"
              :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'"
              :label="props.row.grade"
            />
          </q-td>
        </template>
      </q-table>
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 1080px;
  margin: 0 auto;
}
</style>
