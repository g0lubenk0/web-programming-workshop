<script setup>
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'

import BookDialog from '../components/BookDialog.vue'
import BookStatusChip from '../components/BookStatusChip.vue'
import RatingStars from '../components/RatingStars.vue'
import { RATING_MAX } from '../constants'
import { useBookStatus } from '../composables/useBookStatus'
import { useBooksStore } from '../stores/books'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()

const store = useBooksStore()
const { loading, saving, busy, loaded } = storeToRefs(store)

const { statusMeta, formatDate, ratingLabel, isOverdue } = useBookStatus()

const bookId = computed(() => Number(route.params.id))

const book = computed(
  () => store.books.find((item) => item.id === bookId.value) ?? null
)

const meta = computed(() => (book.value ? statusMeta(book.value) : null))
const overdue = computed(() => (book.value ? isOverdue(book.value) : false))

const statusText = computed(() => {
  if (!book.value || !meta.value) return ''

  if (!book.value.issued) return meta.value.label

  return `${meta.value.label} · вернуть ${formatDate(book.value.dueDate)}`
})

const dialogOpen = ref(false)
const issuePreset = ref(false)

function openEdit() {
  issuePreset.value = false
  dialogOpen.value = true
}

function openIssue() {
  issuePreset.value = true
  dialogOpen.value = true
}

async function onSave(payload) {
  const updated = await store.updateBook(bookId.value, payload)

  if (!updated) {
    $q.notify({
      type: 'negative',
      message: store.error || 'Не удалось сохранить изменения',
    })
    return
  }

  dialogOpen.value = false
  $q.notify({
    type: 'positive',
    message: `Книга «${updated.title}» сохранена`,
  })
}

async function returnToFund() {
  const updated = await store.returnBook(bookId.value)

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

async function changeRating(value) {
  if (!book.value) return
  if (Number(value) === Number(book.value.rating)) return

  const updated = await store.setRating(bookId.value, value)

  if (!updated) {
    $q.notify({
      type: 'negative',
      message: store.error || 'Не удалось сохранить оценку',
    })
    return
  }

  $q.notify({
    type: 'positive',
    message: `Оценка: ${updated.rating} из ${RATING_MAX}`,
    timeout: 1500,
  })
}

async function refresh() {
  const ok = await store.refreshBook(bookId.value)

  $q.notify({
    type: ok ? 'positive' : 'negative',
    message: ok ? 'Данные обновлены с сервера' : store.error || 'Повторите позже',
    timeout: ok ? 1500 : 3000,
  })
}

function confirmDelete() {
  if (!book.value) return

  const { id, title } = book.value

  $q.dialog({
    title: 'Удаление',
    message: `Удалить книгу «${title}»?`,
    cancel: { label: 'Отмена', flat: true, noCaps: true },
    ok: { label: 'Удалить', color: 'negative', noCaps: true },
    persistent: true,
  }).onOk(async () => {
    const ok = await store.removeBooks([id])

    if (!ok) {
      $q.notify({
        type: 'negative',
        message: store.error || 'Не удалось удалить книгу',
      })
      return
    }

    $q.notify({ type: 'positive', message: `Книга «${title}» удалена` })

    router.push({ name: 'catalog' })
  })
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <q-btn
        class="back-btn"
        flat
        color="primary"
        icon="arrow_back"
        label="К каталогу"
        no-caps
        :to="{ name: 'catalog' }"
      />

      <div v-if="loading && !book" class="loading-state">
        <q-spinner color="primary" size="40px" />
      </div>

      <div v-else-if="!loaded" class="not-loaded text-grey-7">
        Данные ещё не загружены. Проверьте, запущен ли JSON Server,
        и повторите загрузку.
      </div>

      <template v-else-if="book">
        <div class="row items-start q-mt-sm q-mb-md q-col-gutter-sm">
          <div class="col-12 col-md">
            <h1 class="text-h5 q-mt-none q-mb-xs book-title">{{ book.title }}</h1>
            <div class="text-subtitle2 text-grey-7">
              {{ book.author }} · ID: {{ book.id }} · параметр адреса
              <code>id = {{ route.params.id }}</code>
            </div>
          </div>

          <div class="col-12 col-md-auto">
            <BookStatusChip class="status-chip" :book="book" show-due />
          </div>
        </div>

        <q-banner
          v-if="overdue"
          class="overdue-banner bg-red-1 text-negative q-mb-md"
          rounded
        >
          <template #avatar>
            <q-icon name="error" />
          </template>
          Срок возврата прошёл. Книга числится за читателем
          {{ book.borrower ? `«${book.borrower}»` : '' }} —
          свяжитесь с ним или продлите дату в форме редактирования.
        </q-banner>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-8">
            <q-card flat bordered class="details-card">
              <q-card-section>
                <div class="text-subtitle1 text-weight-medium q-mb-xs">
                  Сведения о книге
                </div>
                <div class="text-caption text-grey-7">
                  Данные пришли из store, а store — из GET /books
                </div>
              </q-card-section>

              <q-list separator class="details-list">
                <q-item>
                  <q-item-section>
                    <q-item-label caption>Жанр</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-chip dense square color="grey-3" text-color="grey-9" :label="book.genre" />
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section>
                    <q-item-label caption>Год издания</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-item-label>{{ book.year }}</q-item-label>
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section>
                    <q-item-label caption>Объём</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-item-label>{{ book.pages }} стр.</q-item-label>
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section>
                    <q-item-label caption>Оценка</q-item-label>
                    <q-item-label class="text-caption text-grey-7">
                      {{ ratingLabel(book.rating) }} · нажмите на звезду,
                      чтобы поставить свою
                    </q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <div class="column items-end">
                      <RatingStars
                        class="rating-edit"
                        :model-value="Number(book.rating) || 0"
                        :readonly="busy"
                        size="1.5em"
                        show-value
                        @update:model-value="changeRating"
                      />
                    </div>
                  </q-item-section>
                </q-item>

                <q-item>
                  <q-item-section>
                    <q-item-label caption>Статус</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-item-label :class="`text-${meta.textColor}`">
                      {{ statusText }}
                    </q-item-label>
                  </q-item-section>
                </q-item>

                <q-item v-if="book.issued">
                  <q-item-section>
                    <q-item-label caption>Читатель</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-item-label class="reader-name">
                      {{ book.borrower || 'не указан' }}
                    </q-item-label>
                  </q-item-section>
                </q-item>

                <q-item v-if="book.issued">
                  <q-item-section>
                    <q-item-label caption>Дата возврата</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-item-label class="due-date">
                      {{ formatDate(book.dueDate) }}
                    </q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-card>
          </div>

          <div class="col-12 col-md-4">
            <q-card flat bordered class="actions-card">
              <q-card-section>
                <div class="text-subtitle1 text-weight-medium q-mb-sm">
                  Действия
                </div>

                <q-btn
                  class="edit-btn full-width q-mb-sm"
                  color="primary"
                  icon="edit"
                  label="Редактировать"
                  no-caps
                  :disable="busy"
                  @click="openEdit"
                />

                <q-btn
                  v-if="book.issued"
                  class="return-btn full-width q-mb-sm"
                  color="positive"
                  outline
                  icon="assignment_return"
                  label="Вернуть в фонд"
                  no-caps
                  :disable="busy"
                  :loading="saving"
                  @click="returnToFund"
                />

                <q-btn
                  v-else
                  class="issue-btn full-width q-mb-sm"
                  color="primary"
                  outline
                  icon="assignment_turned_in"
                  label="Выдать читателю"
                  no-caps
                  :disable="busy"
                  @click="openIssue"
                />

                <q-btn
                  class="refresh-book full-width q-mb-sm"
                  flat
                  color="grey-8"
                  icon="cloud_download"
                  label="Обновить с сервера"
                  no-caps
                  :disable="busy"
                  :loading="loading"
                  @click="refresh"
                />

                <q-separator class="q-my-sm" />

                <q-btn
                  class="delete-btn full-width"
                  flat
                  color="negative"
                  icon="delete"
                  label="Удалить книгу"
                  no-caps
                  :disable="busy"
                  @click="confirmDelete"
                />
              </q-card-section>

              <q-card-section class="q-pt-none">
                <div class="text-caption text-grey-7">
                  Возврат и оценка — это PATCH: на сервер уходят только
                  изменённые поля. Удаление сначала спрашивает подтверждение
                  через $q.dialog.
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>
      </template>

      <template v-else>
        <h1 class="text-h5 q-mt-sm q-mb-md">Книга не найдена</h1>

        <q-banner class="error-banner bg-red-1 text-negative q-mb-md" rounded>
          <template #avatar>
            <q-icon name="error" />
          </template>

          Книги с ID «{{ route.params.id }}» нет в каталоге. Возможно,
          запись удалили или в ссылке опечатка.
        </q-banner>

        <div class="row q-gutter-sm">
          <q-btn
            class="to-catalog-btn"
            color="primary"
            icon="arrow_back"
            label="К каталогу"
            no-caps
            :to="{ name: 'catalog' }"
          />
          <q-btn
            class="to-home-btn"
            outline
            color="grey-8"
            icon="home"
            label="На главную"
            no-caps
            :to="{ name: 'home' }"
          />
        </div>
      </template>

      <BookDialog
        v-model="dialogOpen"
        :book="book"
        :saving="saving"
        :preset-issued="issuePreset"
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

.book-title {
  font-weight: 600;
}

.details-card,
.actions-card {
  border-radius: 8px;
  height: 100%;
}

.details-list :deep(.q-item) {
  min-height: 52px;
}

.loading-state {
  padding: 32px 0;
}

.not-loaded {
  padding: 24px 0;
}
</style>
