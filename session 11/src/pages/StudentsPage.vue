<script setup>
import { computed, ref, watch } from 'vue'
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
    label: 'Сдал?',
    field: (row) => (isPassed(row) ? 'Да' : 'Нет'),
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

function isPassed(row) {
  return Number(row.grade) >= PASS_GRADE
}

function initial(name) {
  return String(name ?? '').trim().charAt(0).toUpperCase() || '?'
}

// Один реактивный источник определяет представление без изменения разметки
// данных: xs — список, sm — карточки, md и шире — таблица.
const viewMode = computed(() => {
  if ($q.screen.xs) return 'list'
  if ($q.screen.lt.md) return 'cards'
  return 'table'
})

const filter = ref('')
const selected = ref([])
const pagination = ref({
  sortBy: 'name',
  descending: false,
  page: 1,
  rowsPerPage: 5,
})

const visibleStudents = computed(() => {
  const query = filter.value.trim().toLowerCase()
  if (!query) return students.value

  return students.value.filter((row) => {
    const fields = [
      row.name,
      row.group,
      row.grade,
      statusLabel(row.status),
      isPassed(row) ? 'сдал' : 'не сдал',
    ]

    return fields.some((value) =>
      String(value ?? '')
        .toLowerCase()
        .includes(query)
    )
  })
})

watch(filter, () => {
  pagination.value.page = 1
})

const emptyMessage = computed(() => {
  if (!loaded.value) {
    return 'Данные ещё не загружены. Проверьте, запущен ли JSON Server, и обновите данные.'
  }

  if (filter.value.trim()) return 'По запросу ничего не найдено.'

  return 'Студентов пока нет. Добавьте первого.'
})

const tableNoDataLabel = computed(() => {
  if (loading.value) return 'Загрузка…'
  if (!loaded.value) return 'Данные не загружены'
  if (filter.value.trim()) return 'Ничего не найдено'
  return 'Студентов нет'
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
      <div class="row items-start q-col-gutter-sm q-mb-md">
        <div class="col-12 col-sm">
          <h1 class="text-h5 q-mt-none q-mb-xs">Студенты</h1>
          <div class="text-subtitle2 text-muted">
            Адаптивный список: таблица, карточки или компактные строки
          </div>
        </div>

        <div class="col-12 col-sm-auto">
          <div class="row items-center q-gutter-sm stats-row">
            <template v-if="loaded">
              <q-badge
                class="passed-badge q-pa-sm"
                color="positive"
                text-color="white"
              >
                Сдали: {{ passedCount }} из {{ total }}
              </q-badge>
              <q-badge
                class="average q-pa-sm"
                color="primary"
                text-color="white"
              >
                Средний балл: {{ average }}
              </q-badge>
            </template>
            <q-badge
              v-else
              class="q-pa-sm"
              color="grey-7"
              text-color="white"
            >
              Статистика появится после загрузки
            </q-badge>
          </div>
        </div>
      </div>

      <div class="row q-col-gutter-sm items-center q-mb-md students-toolbar">
        <div class="col-12 col-sm">
          <q-input
            v-model="filter"
            class="filter-input"
            dense
            outlined
            debounce="300"
            clearable
            placeholder="Поиск по имени, группе или статусу"
            aria-label="Поиск студентов"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>
        </div>

        <div class="col-auto">
          <div class="row items-center q-gutter-xs no-wrap">
            <q-btn
              v-if="viewMode === 'table' && selected.length"
              class="delete-selected"
              color="negative"
              flat
              icon="delete"
              :label="`Удалить (${selected.length})`"
              :disable="busy || !loaded"
              @click="confirmDeleteSelected"
            />

            <q-btn
              class="refresh-btn"
              flat
              round
              icon="refresh"
              aria-label="Обновить"
              :disable="busy"
              @click="refresh"
            />

            <q-btn
              class="add-btn"
              color="primary"
              icon="add"
              label="Добавить"
              :disable="busy || !loaded"
              @click="openAdd"
            />
          </div>
        </div>
      </div>

      <!-- md и шире: привычная таблица с сортировкой и выбором строк -->
      <template v-if="viewMode === 'table'">
        <q-table
          class="students-table"
          title="Список студентов"
          :rows="visibleStudents"
          :columns="columns"
          row-key="id"
          v-model:pagination="pagination"
          :rows-per-page-options="[5, 10, 20]"
          :pagination-label="
            (first, end, totalCount) =>
              `${first}–${end} из ${totalCount}`
          "
          selection="multiple"
          v-model:selected="selected"
          :loading="loading"
          :no-data-label="tableNoDataLabel"
          no-results-label="Ничего не найдено"
          flat
          bordered
        >
          <template #loading>
            <q-inner-loading showing color="primary">
              <q-spinner color="primary" size="36px" />
            </q-inner-loading>
          </template>

          <template #body-cell-grade="props">
            <q-td :props="props">
              <q-badge
                class="grade-badge"
                :color="isPassed(props.row) ? 'green-8' : 'red-8'"
                text-color="white"
                :label="props.row.grade"
              />
            </q-td>
          </template>

          <template #body-cell-status="props">
            <q-td :props="props">
              <q-badge
                :color="isPassed(props.row) ? 'green-8' : 'red-8'"
                text-color="white"
                :label="isPassed(props.row) ? 'Сдал' : 'Не сдал'"
              />
            </q-td>
          </template>

          <template #body-cell-enrollmentStatus="props">
            <q-td :props="props">
              <q-badge
                class="enrollment-status"
                :color="statusColor(props.row.status)"
                text-color="white"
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
      </template>

      <!-- sm: карточки с теми же данными и действиями -->
      <div v-else-if="viewMode === 'cards'" class="student-cards">
        <div v-if="loading" class="loading-state">
          <q-spinner color="primary" size="36px" />
        </div>

        <div v-else-if="loaded && visibleStudents.length" class="row q-col-gutter-md">
          <div
            v-for="row in visibleStudents"
            :key="row.id"
            class="col-12 col-sm-6"
          >
            <q-card flat bordered class="student-card-item">
              <q-card-section>
                <div class="row items-start no-wrap">
                  <q-avatar color="primary" text-color="white" size="40px">
                    {{ initial(row.name) }}
                  </q-avatar>

                  <div class="col q-ml-sm student-card-main">
                    <div class="text-subtitle1 text-weight-medium ellipsis">
                      {{ row.name }}
                    </div>
                    <div class="text-caption text-muted">
                      {{ row.group || 'Группа не указана' }}
                    </div>
                  </div>

                  <q-badge
                    class="grade-badge"
                    :color="isPassed(row) ? 'green-8' : 'red-8'"
                    text-color="white"
                    :label="row.grade"
                  />
                </div>

                <div class="row items-center q-gutter-xs q-mt-md">
                  <q-badge
                    :color="isPassed(row) ? 'green-8' : 'red-8'"
                    text-color="white"
                    :label="isPassed(row) ? 'Сдал' : 'Не сдал'"
                  />
                  <q-badge
                    class="enrollment-status"
                    :color="statusColor(row.status)"
                    text-color="white"
                    :label="statusLabel(row.status)"
                  />
                </div>
              </q-card-section>

              <q-separator />

              <q-card-actions align="right" class="q-px-md">
                <q-btn
                  class="open-btn"
                  flat
                  dense
                  no-caps
                  color="primary"
                  icon="visibility"
                  label="Открыть"
                  :to="{ name: 'student', params: { id: row.id } }"
                />
                <q-btn
                  class="edit-btn"
                  flat
                  dense
                  round
                  color="primary"
                  icon="edit"
                  aria-label="Редактировать"
                  :disable="busy || !loaded"
                  @click="openEdit(row)"
                />
                <q-btn
                  class="delete-btn"
                  flat
                  dense
                  round
                  color="negative"
                  icon="delete"
                  aria-label="Удалить"
                  :disable="busy || !loaded"
                  @click="confirmDelete(row)"
                />
              </q-card-actions>
            </q-card>
          </div>
        </div>

        <q-card v-else flat bordered class="empty-state">
          <q-card-section class="text-muted">
            {{ emptyMessage }}
          </q-card-section>
        </q-card>
      </div>

      <!-- xs: самый компактный вариант — q-list + q-item -->
      <template v-else>
        <div v-if="loading" class="loading-state">
          <q-spinner color="primary" size="36px" />
        </div>

        <q-card
          v-else-if="loaded && visibleStudents.length"
          flat
          bordered
          class="compact-list-card"
        >
          <q-list class="compact-list" separator>
            <q-item
              v-for="row in visibleStudents"
              :key="row.id"
              class="compact-item"
            >
              <q-item-section avatar>
                <q-avatar color="primary" text-color="white" size="34px">
                  {{ initial(row.name) }}
                </q-avatar>
              </q-item-section>

              <q-item-section class="compact-main">
                <router-link
                  class="compact-link"
                  :to="{ name: 'student', params: { id: row.id } }"
                >
                  <q-item-label class="compact-name text-weight-medium">
                    {{ row.name }}
                  </q-item-label>
                  <q-item-label caption class="compact-caption text-muted">
                    {{ row.group || '—' }} · {{ statusLabel(row.status) }}
                  </q-item-label>
                </router-link>
              </q-item-section>

              <q-item-section side>
                <div class="row items-center no-wrap q-gutter-x-xs">
                  <q-badge
                    class="grade-badge"
                    :color="isPassed(row) ? 'green-8' : 'red-8'"
                    text-color="white"
                    :label="row.grade"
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
                    @click.stop="openEdit(row)"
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
                    @click.stop="confirmDelete(row)"
                  />
                </div>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>

        <q-card v-else flat bordered class="empty-state">
          <q-card-section class="text-muted">
            {{ emptyMessage }}
          </q-card-section>
        </q-card>
      </template>

      <div class="text-caption text-muted q-mt-md">
        До 600 px — компактный список, от 600 до 1023 px — карточки,
        от 1024 px — таблица. Поиск работает по загруженному массиву,
        а средний балл считается по всему списку.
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
  width: 100%;
  max-width: 420px;
}

.passed-badge {
  font-weight: 500;
}

.average {
  font-weight: 500;
}

.student-card-item {
  height: 100%;
  border-radius: 8px;
}

.student-card-main {
  min-width: 0;
}

.compact-list-card {
  overflow: hidden;
  border-radius: 8px;
}

.compact-main {
  min-width: 0;
}

.compact-name,
.compact-caption {
  white-space: normal;
  overflow-wrap: anywhere;
  line-height: 1.25;
}

.compact-link {
  display: block;
  color: inherit;
  text-decoration: none;
}

.compact-link:hover .compact-name,
.compact-link:focus-visible .compact-name {
  text-decoration: underline;
}

.compact-link:focus-visible {
  outline: 2px solid var(--q-primary);
  outline-offset: 3px;
  border-radius: 3px;
}

.empty-state {
  border-radius: 8px;
}

.loading-state {
  padding: 24px 0;
}

@media (max-width: 599.98px) {
  .stats-row {
    gap: 6px;
  }

  .filter-input {
    max-width: none;
  }

  .students-toolbar .col-auto {
    width: 100%;
  }

  .students-toolbar .col-auto > .row {
    justify-content: flex-end;
  }
}

@media (max-width: 599.98px) {
  .compact-item {
    padding-left: 10px;
    padding-right: 8px;
  }
}
</style>
