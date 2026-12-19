<script setup>
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'

import StudentDialog from '../components/StudentDialog.vue'
import { ENROLLMENT_STATUSES, PASS_GRADE } from '../constants'
import { useStudentsStore } from '../stores/students'

const $q = useQuasar()

const store = useStudentsStore()
const { students, average, passedCount, total, loading, saving, busy, loaded } =
  storeToRefs(store)

const columns = [
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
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
    field: (row) => (Number(row.grade) >= PASS_GRADE ? 'Сдал' : 'Не сдал'),
    align: 'center',
  },
  {
    name: 'enrollmentStatus',
    label: 'Статус обучения',
    field: 'status',
    align: 'center',
  },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

function statusLabel(status) {
  return ENROLLMENT_STATUSES[status]?.label ?? 'Не указан'
}

function statusColor(status) {
  return ENROLLMENT_STATUSES[status]?.color ?? 'grey'
}

const filter = ref('')
const selected = ref([])
const pagination = ref({
  sortBy: 'name',
  descending: false,
  page: 1,
  rowsPerPage: 5,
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

async function onSave(data) {
  const isEdit = editing.value !== null
  const ok = isEdit
    ? await store.updateStudent(editing.value.id, data)
    : await store.addStudent(data)

  if (!ok) {
    $q.notify({
      type: 'negative',
      message: store.error || 'Повторите позже',
    })
    return
  }

  selected.value = []
  dialogOpen.value = false
  $q.notify({
    type: 'positive',
    message: isEdit ? 'Данные сохранены' : `Студент ${data.name} добавлен`,
  })
}

function confirmDelete(row) {
  confirmIds([row.id])
}

function confirmDeleteSelected() {
  confirmIds(selected.value.map((item) => item.id))
}

function confirmIds(ids) {
  $q.dialog({
    title: 'Удаление',
    message: `Удалить студентов (${ids.length})?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(async () => {
    const ok = await store.removeStudents(ids)
    selected.value = []
    $q.notify({
      type: ok ? 'positive' : 'negative',
      message: ok ? 'Удалено' : store.error || 'Повторите позже',
    })
  })
}

function refresh() {
  selected.value = []
  store.loadStudents()
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <div class="row items-center q-mb-md">
        <div>
          <h1 class="text-h5 q-mt-none q-mb-xs">Студенты</h1>
          <div class="text-subtitle2 text-grey-7">
            Таблица, окно с формой и уведомления — данные с учебного REST API
          </div>
        </div>

        <q-space />

        <div class="row items-center q-gutter-sm">

          <template v-if="loaded">
            <q-badge
              class="passed-badge q-pa-sm"
              color="green-1"
              text-color="positive"
            >
              Сдали: {{ passedCount }} из {{ total }}
            </q-badge>
            <q-badge class="average q-pa-sm" color="primary">
              Средний балл: {{ average }}
            </q-badge>
          </template>
          <q-badge v-else class="q-pa-sm" color="grey-3" text-color="grey-8">
            Статистика появится после загрузки
          </q-badge>
        </div>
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
        :loading="loading"
        :no-data-label="loaded ? 'Студентов нет' : 'Данные не загружены'"
        no-results-label="Ничего не найдено"
        flat
        bordered
      >
        <template #top-right>
          <q-btn
            class="refresh-btn q-mr-sm"
            flat
            icon="refresh"
            aria-label="Обновить"
            :disable="busy"
            @click="refresh"
          />

          <q-btn
            v-if="selected.length"
            class="delete-selected q-mr-sm"
            color="negative"
            flat
            icon="delete"
            :label="`Удалить (${selected.length})`"
            :disable="busy || !loaded"
            @click="confirmDeleteSelected"
          />

          <q-input
            v-model="filter"
            class="filter-input q-mr-sm"
            dense
            outlined
            debounce="300"
            clearable
            placeholder="Поиск"
            aria-label="Поиск студентов"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>

          <q-btn
            class="add-btn"
            color="primary"
            icon="add"
            label="Добавить"
            :disable="busy || !loaded"
            @click="openAdd"
          />
        </template>

        <template #body-cell-grade="props">
          <q-td :props="props">
            <q-badge
              class="grade-badge"
              :color="
                Number(props.row.grade) >= PASS_GRADE ? 'positive' : 'negative'
              "
              :label="props.row.grade"
            />
          </q-td>
        </template>

        <template #body-cell-status="props">
          <q-td :props="props">
            <q-chip
              dense
              square
              :color="
                Number(props.row.grade) >= PASS_GRADE ? 'green-1' : 'red-1'
              "
              :text-color="
                Number(props.row.grade) >= PASS_GRADE
                  ? 'positive'
                  : 'negative'
              "
              :label="
                Number(props.row.grade) >= PASS_GRADE ? 'Сдал' : 'Не сдал'
              "
            />
          </q-td>
        </template>

        <template #body-cell-enrollmentStatus="props">
          <q-td :props="props">
            <q-badge
              class="enrollment-status"
              :color="statusColor(props.row.status)"
              :label="statusLabel(props.row.status)"
            />
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props">
            <q-btn
              class="open-btn"
              flat
              round
              dense
              color="primary"
              icon="visibility"
              aria-label="Подробнее"
              :to="{ name: 'student', params: { id: props.row.id } }"
            />
            <q-btn
              class="edit-btn"
              flat
              round
              dense
              color="primary"
              icon="edit"
              aria-label="Редактировать"
              :disable="busy || !loaded"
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
              :disable="busy || !loaded"
              @click="confirmDelete(props.row)"
            />
          </q-td>
        </template>
      </q-table>

      <div class="text-caption text-grey-7 q-mt-md">
        Поиск и сортировка работают локально по загруженному массиву. Средний
        балл считается по всему списку и не зависит от поиска и страницы
        таблицы.
      </div>

      <StudentDialog
        v-model="dialogOpen"
        :student="editing"
        :saving="saving"
        @save="onSave"
      />
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 1080px;
  margin: 0 auto;
}

.filter-input {
  width: 220px;
  max-width: 60vw;
}

.passed-badge {
  font-weight: 500;
}

.average {
  font-weight: 500;
}
</style>
