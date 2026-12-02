<script setup>
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'

import BookCard from '../components/BookCard.vue'
import BookDialog from '../components/BookDialog.vue'
import BookStatusChip from '../components/BookStatusChip.vue'
import RatingStars from '../components/RatingStars.vue'
import { GENRES } from '../constants'
import { isOverdue, useBookStatus } from '../composables/useBookStatus'
import { useBooksStore } from '../stores/books'

const $q = useQuasar()
const router = useRouter()

const store = useBooksStore()
const {
  books,
  total,
  availableCount,
  issuedCount,
  overdueCount,
  loading,
  saving,
  busy,
  loaded,
} = storeToRefs(store)

const { statusOf, formatDate } = useBookStatus()

const columns = [
  {
    name: 'title',
    label: 'Название',
    field: 'title',
    align: 'left',
    sortable: true,
    headerStyle: 'width: 32%',
  },
  {
    name: 'genre',
    label: 'Жанр',
    field: 'genre',
    align: 'left',
    sortable: true,
    headerStyle: 'width: 12%',
  },
  {
    name: 'year',
    label: 'Год',
    field: 'year',
    align: 'center',
    sortable: true,
    headerStyle: 'width: 64px',
  },
  {
    name: 'rating',
    label: 'Рейтинг',
    field: 'rating',
    align: 'center',
    sortable: true,
    headerStyle: 'width: 104px',
  },
  {
    name: 'status',
    label: 'Статус',
    field: (row) => statusOf(row),
    align: 'left',
    sortable: true,
    headerStyle: 'width: 130px',
  },
  {
    name: 'dueDate',
    label: 'Возврат',
    field: 'dueDate',
    align: 'center',
    sortable: true,
    headerStyle: 'width: 110px',
  },
  {
    name: 'actions',
    label: 'Действия',
    field: 'actions',
    align: 'right',
    headerStyle: 'width: 160px',
  },
]

const filter = ref({ search: '', genre: null, status: 'all' })

const statusOptions = [
  { label: 'Все статусы', value: 'all' },
  { label: 'В фонде', value: 'available' },
  { label: 'На руках', value: 'issued' },
  { label: 'Просрочены', value: 'overdue' },
]

const selected = ref([])

const pagination = ref({
  sortBy: 'title',
  descending: false,
  page: 1,
  rowsPerPage: 10,
})

const isFiltered = computed(
  () =>
    Boolean(filter.value.search) ||
    Boolean(filter.value.genre) ||
    filter.value.status !== 'all'
)

function filterBooks(rows, terms) {
  const source = Array.isArray(rows) ? rows : []
  if (!terms) return source

  const needle = String(terms.search ?? '').trim().toLowerCase()

  return source.filter((book) => {
    if (needle) {
      const haystack = `${book.title} ${book.author} ${book.genre}`.toLowerCase()
      if (!haystack.includes(needle)) return false
    }

    if (terms.genre && book.genre !== terms.genre) return false

    if (terms.status === 'available' && book.issued) return false
    if (terms.status === 'issued' && !book.issued) return false
    if (terms.status === 'overdue' && !isOverdue(book)) return false

    return true
  })
}

const filteredCount = computed(() => filterBooks(books.value, filter.value).length)

watch(
  () => [filter.value.search, filter.value.genre, filter.value.status],
  () => {
    pagination.value.page = 1
  }
)

const dialogOpen = ref(false)
const editing = ref(null)
const issuePreset = ref(false)

function openAdd() {
  editing.value = null
  issuePreset.value = false
  dialogOpen.value = true
}

function openEdit(row) {
  editing.value = row
  issuePreset.value = false
  dialogOpen.value = true
}

async function onSave(payload) {
  const isEdit = editing.value !== null

  if (isEdit) {
    const updated = await store.updateBook(editing.value.id, payload)

    if (!updated) {
      $q.notify({
        type: 'negative',
        message: store.error || 'Не удалось сохранить изменения',
      })
      return
    }

    selected.value = []
    dialogOpen.value = false
    $q.notify({
      type: 'positive',
      message: `Книга «${updated.title}» сохранена`,
    })
    return
  }

  const created = await store.addBook(payload)

  if (!created) {
    $q.notify({
      type: 'negative',
      message: store.error || 'Не удалось добавить книгу',
    })
    return
  }

  dialogOpen.value = false
  $q.notify({
    type: 'positive',
    message: `Книга «${created.title}» добавлена`,

    actions: [
      {
        label: 'Открыть',
        color: 'white',
        handler: () => {
          router.push({ name: 'book', params: { id: created.id } })
        },
      },
    ],
  })
}

async function toggleIssued(row) {
  if (!row.issued) {
    editing.value = row
    issuePreset.value = true
    dialogOpen.value = true
    return
  }

  const updated = await store.returnBook(row.id)

  if (!updated) {
    $q.notify({
      type: 'negative',
      message: store.error || 'Не удалось вернуть книгу',
    })
    return
  }

  $q.notify({
    type: 'positive',
    message: `«${updated.title}» вернулась в фонд`,
  })
}

function confirmDelete(row) {
  confirmIds([row.id])
}

function confirmDeleteSelected() {
  confirmIds(selected.value.map((book) => book.id))
}

function confirmIds(ids) {
  const titles = books.value
    .filter((book) => ids.includes(book.id))
    .map((book) => `«${book.title}»`)

  const message =
    ids.length === 1
      ? `Удалить книгу ${titles[0]}?`
      : `Удалить книги (${ids.length})?`

  $q.dialog({
    title: 'Удаление',
    message,
    cancel: { label: 'Отмена', flat: true, noCaps: true },
    ok: { label: 'Удалить', color: 'negative', noCaps: true },
    persistent: true,
  }).onOk(async () => {
    const ok = await store.removeBooks(ids)

    selected.value = []
    $q.notify({
      type: ok ? 'positive' : 'negative',
      message: ok ? 'Записи удалены' : store.error || 'Повторите позже',
    })
  })
}

function refresh() {
  selected.value = []
  store.loadBooks()
}

function resetFilters() {
  filter.value = { search: '', genre: null, status: 'all' }
}

function openBook(book) {
  router.push({ name: 'book', params: { id: book.id } })
}

function dueClass(book) {
  if (!book.issued) return 'text-grey-6'
  if (isOverdue(book)) return 'text-negative text-weight-medium'
  return 'text-grey-9'
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <div class="row items-center q-mb-md q-col-gutter-sm">
        <div class="col-12 col-md">
          <h1 class="text-h5 q-mt-none q-mb-xs">Каталог книг</h1>
          <div class="text-subtitle2 text-grey-7">
            Таблица с поиском, сортировкой и постраничным выводом — данные
            с учебного REST API
          </div>
        </div>

        <div class="col-12 col-md-auto">

          <div v-if="loaded" class="row items-center q-gutter-sm">
            <q-badge class="catalog-total q-pa-sm" color="primary">
              Всего: {{ total }}
            </q-badge>
            <q-badge class="catalog-available q-pa-sm" color="green-1" text-color="positive">
              В фонде: {{ availableCount }}
            </q-badge>
            <q-badge class="catalog-issued q-pa-sm" color="blue-1" text-color="primary">
              На руках: {{ issuedCount }}
            </q-badge>
            <q-badge class="catalog-overdue q-pa-sm" color="red-1" text-color="negative">
              Просрочено: {{ overdueCount }}
            </q-badge>
          </div>
          <q-badge v-else class="catalog-not-loaded q-pa-sm" color="grey-3" text-color="grey-8">
            Данные не загружены
          </q-badge>
        </div>
      </div>

      <q-card flat bordered class="filters q-mb-md">
        <q-card-section>
          <div class="row q-col-gutter-sm items-center">
            <div class="col-12 col-sm-5 col-md-4">
              <q-input
                v-model="filter.search"
                class="filter-search"
                dense
                outlined
                clearable
                debounce="300"
                placeholder="Поиск по названию, автору или жанру"
                aria-label="Поиск книг"
              >
                <template #prepend>
                  <q-icon name="search" />
                </template>
              </q-input>
            </div>

            <div class="col-6 col-sm-3 col-md-2">
              <q-select
                v-model="filter.genre"
                class="filter-genre"
                :options="GENRES"
                label="Жанр"
                dense
                outlined
                clearable
                options-cover
              />
            </div>

            <div class="col-6 col-sm-4 col-md-3">
              <q-select
                v-model="filter.status"
                class="filter-status"
                :options="statusOptions"
                label="Статус"
                dense
                outlined
                emit-value
                map-options
                options-cover
              />
            </div>

            <div class="col-12 col-md-auto">
              <q-btn
                class="reset-filters"
                flat
                color="primary"
                icon="filter_alt_off"
                label="Сбросить"
                no-caps
                :disable="!isFiltered"
                @click="resetFilters"
              />
            </div>
          </div>

          <div v-if="loaded" class="text-caption text-grey-7 q-mt-sm">
            Найдено записей:
            <span class="found-count text-weight-medium">{{ filteredCount }}</span>
            из {{ total }}. Поиск и сортировка работают локально по уже
            загруженному массиву.
          </div>
          <div v-else class="text-caption text-grey-7 q-mt-sm">
            Как только сервер ответит, здесь появится количество записей.
          </div>
        </q-card-section>
      </q-card>

      <q-table
        class="books-table"
        title="Список книг"
        :rows="books"
        :columns="columns"
        row-key="id"
        :filter="filter"
        :filter-method="filterBooks"
        v-model:pagination="pagination"
        :rows-per-page-options="[10, 20, 50]"
        :grid="$q.screen.lt.md"
        selection="multiple"
        v-model:selected="selected"
        :loading="loading"
        :no-data-label="loaded ? 'Книг нет' : 'Данные не загружены'"
        no-results-label="Ничего не найдено — измените условия поиска"
        dense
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

          <q-btn
            class="add-btn"
            color="primary"
            icon="add"
            label="Добавить"
            no-caps
            :disable="busy || !loaded"
            @click="openAdd"
          />
        </template>

        <template #body-cell-title="props">
          <q-td :props="props">
            <div class="title-cell">{{ props.row.title }}</div>
            <div class="text-caption text-grey-7">
              {{ props.row.author }} · {{ props.row.pages }} стр.
            </div>
          </q-td>
        </template>

        <template #body-cell-rating="props">
          <q-td :props="props">
            <RatingStars
              :model-value="Number(props.row.rating) || 0"
              size="1em"
            />
          </q-td>
        </template>

        <template #body-cell-status="props">
          <q-td :props="props">
            <BookStatusChip :book="props.row" />
          </q-td>
        </template>

        <template #body-cell-dueDate="props">
          <q-td :props="props" class="due-cell">
            <span :class="dueClass(props.row)">
              {{ formatDate(props.row.dueDate) }}
            </span>
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props" class="actions-cell">
            <q-btn
              class="open-btn"
              flat
              round
              dense
              color="primary"
              icon="visibility"
              aria-label="Подробнее"
              :to="{ name: 'book', params: { id: props.row.id } }"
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
              v-if="props.row.issued"
              class="return-btn"
              flat
              round
              dense
              color="positive"
              icon="assignment_return"
              aria-label="Вернуть в фонд"
              :disable="busy || !loaded"
              @click="toggleIssued(props.row)"
            >
              <q-tooltip>Вернуть в фонд</q-tooltip>
            </q-btn>
            <q-btn
              v-else
              class="issue-btn"
              flat
              round
              dense
              color="primary"
              icon="assignment_turned_in"
              aria-label="Выдать читателю"
              :disable="busy || !loaded"
              @click="toggleIssued(props.row)"
            >
              <q-tooltip>Выдать читателю</q-tooltip>
            </q-btn>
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

        <template #no-data>
          <div class="no-data-state full-width row flex-center q-gutter-sm text-grey-7">
            <q-icon name="menu_book" size="22px" />
            <span>{{ loaded ? 'Книг нет' : 'Данные не загружены' }}</span>
          </div>
        </template>

        <template #item="props">
          <div class="q-pa-xs col-12 col-sm-6">
            <BookCard :book="props.row" @open="openBook" />
          </div>
        </template>
      </q-table>

      <div class="text-caption text-grey-7 q-mt-md">
        На узком экране таблица превращается в карточки: строка из семи
        колонок на телефоне нечитаема. Кнопки удаления и выдачи остаются
        в карточке книги.
      </div>

      <BookDialog
        v-model="dialogOpen"
        :book="editing"
        :saving="saving"
        :preset-issued="issuePreset"
        @save="onSave"
      />
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 1180px;
  margin: 0 auto;
}

.filters {
  border-radius: 8px;
}

.title-cell {
  font-weight: 500;
}

.actions-cell {
  white-space: nowrap;
}

.due-cell {
  white-space: nowrap;
}

.books-table :deep(tbody tr) {
  cursor: default;
}
</style>
