<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'

import { useLocalStorage } from '../composables/useLocalStorage'
import { PASS_GRADE } from '../constants'

const $q = useQuasar()

const students = useLocalStorage('students-exercise-2', [
  { id: 1, name: 'Анна', grade: 80 },
  { id: 2, name: 'Борис', grade: 90 },
  { id: 3, name: 'Вера', grade: 55 },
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
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

const filter = ref('')
const pagination = ref({
  sortBy: 'name',
  descending: false,
  page: 1,
  rowsPerPage: 5,
})

function quickGrade(row) {
  $q.dialog({
    title: 'Изменить оценку',
    message: `${row.name}: сейчас ${row.grade}. Введите новую оценку от 0 до 100.`,
    prompt: {
      model: String(row.grade),
      type: 'text',
      label: 'Новая оценка',
      outlined: true,
      dense: true,
    },
    cancel: 'Отмена',
    ok: { label: 'Сохранить', color: 'primary' },
    persistent: true,
  }).onOk((value) => {

    const raw = String(value ?? '').trim()
    const grade = Number(raw)

    if (raw === '' || !Number.isFinite(grade) || grade < 0 || grade > 100) {
      $q.notify({
        type: 'negative',
        message: 'Оценка должна быть числом от 0 до 100',
      })
      return
    }

    row.grade = grade
    $q.notify({ type: 'positive', message: `${row.name}: оценка ${grade}` })
  })
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-xs">Быстрая оценка</h1>
      <div class="text-subtitle2 text-grey-7 q-mb-md">
        Упражнение 2: кнопка в колонке действий открывает окно с полем ввода
      </div>

      <q-table
        class="exercise-table"
        title="Студенты"
        :rows="students"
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
              :color="Number(props.row.grade) >= PASS_GRADE ? 'positive' : 'negative'"
              :label="props.row.grade"
            />
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props">
            <q-btn
              class="grade-btn"
              flat
              round
              dense
              color="primary"
              icon="grade"
              aria-label="Изменить оценку"
              @click="quickGrade(props.row)"
            />
          </q-td>
        </template>
      </q-table>
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 900px;
  margin: 0 auto;
}
</style>
