<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { PASS_GRADE } from '../constants'
import { students } from '../data/students'
import { studentStatus } from '../utils/students'

const route = useRoute()
const router = useRouter()

const search = ref(String(route.query.q ?? ''))

watch(search, (value) => {
  if (String(route.query.q ?? '') === value) return

  const query = { ...route.query }
  if (value) query.q = value
  else delete query.q

  router.replace({ query })
})

watch(
  () => route.query.q,
  (value) => {
    const next = String(value ?? '')
    if (next !== search.value) search.value = next
  }
)

const filteredStudents = computed(() => {
  const term = search.value.trim().toLowerCase()
  if (!term) return students

  return students.filter((student) =>
    [student.name, student.group, student.city].some((field) =>
      String(field).toLowerCase().includes(term)
    )
  )
})

const columns = [
  { name: 'name', label: 'Студент', field: 'name', align: 'left', sortable: true },
  { name: 'group', label: 'Группа', field: 'group', align: 'left' },
  { name: 'grade', label: 'Оценка', field: 'grade', align: 'center', sortable: true },
  {
    name: 'status',
    label: 'Статус',
    field: (row) => studentStatus(row.grade),
    align: 'center',
  },
  { name: 'actions', label: '', field: 'actions', align: 'right' },
]

function openStudent(id) {
  router.push({ name: 'student', params: { id } })
}

function resetSearch() {
  search.value = ''
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <div class="row items-center q-mb-md">
        <div>
          <h1 class="text-h5 q-mt-none q-mb-xs">Студенты</h1>
          <div class="text-subtitle2 text-grey-7">
            Таблица списка и переход в карточку по кнопке «Подробнее»
          </div>
        </div>

        <q-space />

        <q-badge color="primary" class="found-badge q-pa-sm">
          Найдено: {{ filteredStudents.length }} из {{ students.length }}
        </q-badge>
      </div>

      <q-table
        class="students-table"
        title="Список студентов"
        :rows="filteredStudents"
        :columns="columns"
        row-key="id"
        :rows-per-page-options="[10, 20, 0]"
        no-data-label="Студент не найден"
        no-results-label="Студент не найден"
        flat
        bordered
      >
        <template #top-right>
          <q-input
            v-model="search"
            class="search-input q-mr-sm"
            dense
            outlined
            debounce="300"
            clearable
            placeholder="Поиск по имени, группе, городу"
            aria-label="Поиск студентов"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>

          <q-btn
            v-if="search"
            flat
            color="grey-8"
            icon="filter_alt_off"
            label="Сбросить"
            @click="resetSearch"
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

        <template #body-cell-status="props">
          <q-td :props="props">
            <q-chip
              dense
              square
              :color="Number(props.row.grade) >= PASS_GRADE ? 'green-1' : 'red-1'"
              :text-color="Number(props.row.grade) >= PASS_GRADE ? 'positive' : 'negative'"
              :label="studentStatus(props.row.grade)"
            />
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props">
            <q-btn
              class="open-btn"
              flat
              dense
              no-caps
              color="primary"
              icon-right="arrow_forward"
              label="Подробнее"
              @click="openStudent(props.row.id)"
            />
          </q-td>
        </template>
      </q-table>

      <div class="text-caption text-grey-7 q-mt-md">
        Поиск сохраняется в адресе страницы:
        <code>{{ route.path }}{{ route.query.q ? `?q=${route.query.q}` : '' }}</code>
      </div>
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 1080px;
  margin: 0 auto;
}

.search-input {
  width: 320px;
  max-width: 60vw;
}

.found-badge {
  font-weight: 500;
}
</style>
