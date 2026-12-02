<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'

import BookDialog from '../components/BookDialog.vue'
import { useLocalStorage } from '../composables/useLocalStorage'

const $q = useQuasar()

const books = useLocalStorage('books', [
  { id: 1, title: 'Мастер и Маргарита', genre: 'Роман', pages: 480, read: true },
  { id: 2, title: 'Солярис', genre: 'Фантастика', pages: 224, read: false },
  {
    id: 3,
    title: 'Убийство в «Восточном экспрессе»',
    genre: 'Детектив',
    pages: 288,
    read: true,
  },
  {
    id: 4,
    title: 'Краткая история времени',
    genre: 'Наука',
    pages: 232,
    read: false,
  },
  {
    id: 5,
    title: 'Портрет Дориана Грея',
    genre: 'Роман',
    pages: 320,
    read: false,
  },
])

const columns = [
  {
    name: 'title',
    label: 'Название',
    field: 'title',
    align: 'left',
    sortable: true,
  },
  {
    name: 'genre',
    label: 'Жанр',
    field: 'genre',
    align: 'left',
    sortable: true,
  },
  {
    name: 'pages',
    label: 'Страниц',
    field: 'pages',
    align: 'right',
    sortable: true,
  },
  { name: 'read', label: 'Прочитана', field: 'read', align: 'center' },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

const filter = ref('')
const pagination = ref({
  sortBy: 'title',
  descending: false,
  page: 1,
  rowsPerPage: 5,
})

const readCount = computed(() => books.value.filter((b) => b.read).length)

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

function onSave({ title, genre, pages }) {
  if (editing.value) {
    editing.value.title = title
    editing.value.genre = genre
    editing.value.pages = pages
    $q.notify({ type: 'positive', message: 'Книга сохранена' })
    return
  }

  const nextId = books.value.reduce((max, b) => Math.max(max, b.id), 0) + 1
  books.value.push({ id: nextId, title, genre, pages, read: false })
  $q.notify({ type: 'positive', message: `Книга «${title}» добавлена` })
}

function toggleRead(row, value) {
  row.read = value
}

function confirmDelete(row) {
  $q.dialog({
    title: 'Удаление',
    message: `Удалить книгу «${row.title}»?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(() => {
    books.value = books.value.filter((b) => b.id !== row.id)
    $q.notify({ type: 'info', message: 'Книга удалена' })
  })
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <div class="row items-center q-mb-md">
        <div>
          <h1 class="text-h5 q-mt-none q-mb-xs">Каталог книг</h1>
          <div class="text-subtitle2 text-grey-7">
            Упражнение 3: таблица, флажок, окно добавления и подтверждение
            удаления
          </div>
        </div>

        <q-space />

        <q-badge class="read-count q-pa-sm" color="primary">
          Прочитано: {{ readCount }} из {{ books.length }}
        </q-badge>
      </div>

      <q-table
        class="books-table"
        title="Книги"
        :rows="books"
        :columns="columns"
        row-key="id"
        :filter="filter"
        v-model:pagination="pagination"
        :rows-per-page-options="[5, 10, 20]"
        no-data-label="Книг нет"
        no-results-label="Ничего не найдено"
        flat
        bordered
      >
        <template #top-right>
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

        <template #body-cell-read="props">
          <q-td :props="props">
            <q-checkbox
              class="read-checkbox"
              :model-value="props.row.read"
              :aria-label="`Прочитана: ${props.row.title}`"
              @update:model-value="(value) => toggleRead(props.row, value)"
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

      <BookDialog v-model="dialogOpen" :book="editing" @save="onSave" />
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 1000px;
  margin: 0 auto;
}
</style>
