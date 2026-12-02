<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'

import StudentDialog from '../components/StudentDialog.vue'
import { useLocalStorage } from '../composables/useLocalStorage'
import { PASS_GRADE } from '../constants'

const $q = useQuasar()

const students = useLocalStorage('students', [
  { id: 1, name: 'Анна', grade: 80 },
  { id: 2, name: 'Борис', grade: 90 },
  { id: 3, name: 'Вера', grade: 55 },
])

const columns = [
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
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
const selected = ref([])

const pagination = ref({
  sortBy: 'name',
  descending: false,
  page: 1,
  rowsPerPage: 5,
})

const average = computed(() => {
  if (students.value.length === 0) return 0

  const sum = students.value.reduce((acc, s) => acc + Number(s.grade), 0)
  return Math.round(sum / students.value.length)
})

const dialogOpen = ref(false)

const editing = ref(null)

function openAdd() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(row) {
  editing.value = row
  dialogOpen.value = true
}

function onSave({ name, grade }) {
  if (editing.value) {
    editing.value.name = name
    editing.value.grade = grade
    $q.notify({ type: 'positive', message: 'Данные сохранены' })
    return
  }

  const nextId = students.value.reduce((max, s) => Math.max(max, s.id), 0) + 1
  students.value.push({ id: nextId, name, grade })
  $q.notify({ type: 'positive', message: `Студент ${name} добавлен` })
}

function confirmDelete(row) {
  $q.dialog({
    title: 'Удаление',
    message: `Удалить студента ${row.name}?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(() => {

    students.value = students.value.filter((s) => s.id !== row.id)

    selected.value = selected.value.filter((s) => s.id !== row.id)
    $q.notify({ type: 'info', message: 'Студент удалён' })
  })
}

function confirmDeleteSelected() {

  const ids = selected.value.map((s) => s.id)

  $q.dialog({
    title: 'Удаление',
    message: `Удалить выбранных студентов (${ids.length})?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(() => {
    students.value = students.value.filter((s) => !ids.includes(s.id))
    selected.value = []
    $q.notify({ type: 'info', message: `Удалено: ${ids.length}` })
  })
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <div class="row items-center q-mb-md">
        <div>
          <h1 class="text-h5 q-mt-none q-mb-xs">Студенты</h1>
          <div class="text-subtitle2 text-grey-7">
            Итоговый проект: таблица, окно с формой, уведомления
          </div>
        </div>

        <q-space />

        <q-badge class="average q-pa-sm" color="primary">
          Средний балл: {{ average }}
        </q-badge>
      </div>

      <q-table
        class="students-table"
        title="Список студентов"
        :rows="students"
        :columns="columns"
        row-key="id"
        :filter="filter"
        v-model:pagination="pagination"
        :rows-per-page-options="[5, 10, 20]"
        selection="multiple"
        v-model:selected="selected"
        no-data-label="Студентов нет"
        no-results-label="Ничего не найдено"
        flat
        bordered
      >
        <template #top-right>
          <q-btn
            v-if="selected.length"
            class="delete-selected q-mr-sm"
            color="negative"
            flat
            icon="delete"
            :label="`Удалить (${selected.length})`"
            @click="confirmDeleteSelected"
          />

          <q-input
            v-model="filter"
            class="filter-input q-mr-sm"
            dense
            outlined
            debounce="300"
            placeholder="Поиск"
          >
            <template #append>
              <q-icon name="search" />
            </template>
          </q-input>

          <q-btn
            class="add-btn"
            color="primary"
            icon="add"
            label="Добавить"
            @click="openAdd"
          />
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
              class="edit-btn"
              flat
              round
              dense
              color="primary"
              icon="edit"
              aria-label="Редактировать"
              @click="openEdit(props.row)"
            />
            <q-btn
              class="delete-btn"
              flat
              round
              dense
              color="negative"
              icon="delete"
              aria-label="Удалить"
              @click="confirmDelete(props.row)"
            />
          </q-td>
        </template>
      </q-table>

      <StudentDialog v-model="dialogOpen" :student="editing" @save="onSave" />
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 1080px;
  margin: 0 auto;
}
</style>
