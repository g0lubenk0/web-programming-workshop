<script setup>
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import BookCard from '../components/BookCard.vue'
import StatCard from '../components/StatCard.vue'
import { RATING_MAX } from '../constants'
import { useBookStatus } from '../composables/useBookStatus'
import { useAuthStore } from '../stores/auth'
import { useBooksStore } from '../stores/books'

const router = useRouter()
const auth = useAuthStore()

const store = useBooksStore()
const {
  total,
  availableCount,
  issuedCount,
  overdueCount,
  averageRating,
  genreStats,
  topRated,
  overdueBooks,
  dueSoonBooks,
  loading,
  loaded,
} = storeToRefs(store)

const { formatDate } = useBookStatus()

const tab = ref('genres')

const attentionCount = computed(
  () => overdueBooks.value.length + dueSoonBooks.value.length
)

function openBook(book) {
  router.push({ name: 'book', params: { id: book.id } })
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <div class="row items-center q-mb-md q-col-gutter-sm">
        <div class="col-12 col-sm">
          <h1 class="text-h5 q-mt-none q-mb-xs">Главная</h1>
          <div class="text-subtitle2 text-grey-7">
            Здравствуйте, {{ auth.displayName }}. Сводка по книжному фонду.
          </div>
        </div>

        <div class="col-12 col-sm-auto">
          <q-btn
            class="to-catalog"
            color="primary"
            icon="menu_book"
            label="Открыть каталог"
            no-caps
            :to="{ name: 'catalog' }"
          />
        </div>
      </div>

      <q-spinner v-if="loading" color="primary" size="40px" />

      <div v-else-if="!loaded" class="not-loaded text-grey-7">
        <q-icon name="cloud_off" size="20px" class="q-mr-sm" />
        Данные ещё не загружены. Проверьте, запущен ли JSON Server,
        и нажмите «Обновить данные» в баннере выше.
      </div>

      <template v-else>
        <q-banner
          v-if="total === 0"
          class="empty-catalog bg-amber-1 text-deep-orange-9 q-mb-md"
          rounded
        >
          <template #avatar>
            <q-icon name="menu_book" />
          </template>
          Каталог пуст. Добавьте первую книгу — статистика появится сразу.

          <template #action>
            <q-btn
              flat
              color="deep-orange-9"
              label="В каталог"
              no-caps
              :to="{ name: 'catalog' }"
            />
          </template>
        </q-banner>

        <div class="row q-col-gutter-md q-mb-lg">
          <div class="col-6 col-md-3">
            <StatCard
              label="Всего книг"
              :value="total"
              icon="auto_stories"
              color="primary"
              bg="blue-1"
              :caption="`${genreStats.length} жанров в фонде`"
            />
          </div>

          <div class="col-6 col-md-3">
            <StatCard
              label="В фонде"
              :value="availableCount"
              icon="check_circle"
              color="positive"
              bg="green-1"
              caption="можно выдать читателю"
            />
          </div>

          <div class="col-6 col-md-3">
            <StatCard
              label="На руках"
              :value="issuedCount"
              icon="menu_book"
              color="primary"
              bg="blue-1"
              caption="у читателей"
            />
          </div>

          <div class="col-6 col-md-3">
            <StatCard
              label="Просрочено"
              :value="overdueCount"
              icon="error"
              color="negative"
              bg="red-1"
              :attention="overdueCount > 0"
              :caption="overdueCount > 0 ? 'нужно вернуть книгу' : 'сроки соблюдаются'"
            />
          </div>
        </div>

        <q-card flat bordered class="summary-card">
          <q-tabs
            v-model="tab"
            class="text-primary"
            align="left"
            dense
            no-caps
            narrow-indicator
            active-color="primary"
            indicator-color="primary"
          >
            <q-tab name="genres" icon="category" label="Жанры" />
            <q-tab name="top" icon="star" label="Лучшие книги" />
            <q-tab name="attention" icon="notification_important" label="Требуют внимания">
              <q-badge
                v-if="attentionCount > 0"
                color="negative"
                floating
                :label="attentionCount"
              />
            </q-tab>
          </q-tabs>

          <q-separator />

          <q-tab-panels v-model="tab" animated class="panels">

            <q-tab-panel name="genres">
              <div class="row items-center q-mb-md">
                <div class="text-subtitle2 text-grey-7">
                  Средний рейтинг фонда:
                  <span class="average-rating text-weight-medium text-grey-9">
                    {{ averageRating }} / {{ RATING_MAX }}
                  </span>
                </div>
              </div>

              <div v-if="genreStats.length" class="genre-list">
                <div
                  v-for="item in genreStats"
                  :key="item.genre"
                  class="genre-row q-py-sm"
                >
                  <div class="row items-center q-gutter-sm">
                    <div class="genre-name text-weight-medium">{{ item.genre }}</div>
                    <q-badge class="genre-total" color="grey-3" text-color="grey-9">
                      {{ item.total }}
                      книг
                    </q-badge>
                    <q-chip
                      v-if="item.issued"
                      dense
                      square
                      color="blue-1"
                      text-color="primary"
                      :label="`на руках: ${item.issued}`"
                    />
                    <q-chip
                      v-if="item.overdue"
                      dense
                      square
                      color="red-1"
                      text-color="negative"
                      :label="`просрочено: ${item.overdue}`"
                    />
                  </div>

                  <q-linear-progress
                    class="q-mt-xs"
                    :value="item.issued / item.total"
                    color="primary"
                    track-color="blue-1"
                    rounded
                    size="8px"
                  />
                </div>
              </div>

              <div v-else class="empty-panel text-grey-7">
                Пока нет ни одной книги — распределение по жанрам появится
                после добавления.
              </div>
            </q-tab-panel>

            <q-tab-panel name="top">
              <div class="row q-col-gutter-md">
                <div v-for="book in topRated" :key="book.id" class="col-12 col-sm-6 col-md-4">
                  <BookCard :book="book" compact @open="openBook" />
                </div>
              </div>

              <div v-if="!topRated.length" class="empty-panel text-grey-7">
                Нет книг с выставленной оценкой.
              </div>
            </q-tab-panel>

            <q-tab-panel name="attention">
              <div class="text-subtitle1 text-weight-medium q-mb-xs">
                Просроченные книги
              </div>
              <div class="row q-col-gutter-md overdue-list">
                <div
                  v-for="book in overdueBooks"
                  :key="`overdue-${book.id}`"
                  class="col-12 col-sm-6 col-md-4"
                >
                  <BookCard :book="book" compact @open="openBook" />
                </div>
              </div>
              <q-banner
                v-if="!overdueBooks.length"
                class="bg-green-1 text-positive q-mb-md"
                rounded
              >
                <template #avatar>
                  <q-icon name="check_circle" />
                </template>
                Просроченных книг нет — все читатели вернули книги вовремя.
              </q-banner>

              <q-separator class="q-my-md" />

              <div class="text-subtitle1 text-weight-medium q-mb-xs">
                Скоро вернуть
              </div>
              <div class="text-caption text-grey-7 q-mb-sm">
                Книги, до даты возврата которых осталось не больше трёх дней.
              </div>

              <div class="row q-col-gutter-md due-soon-list">
                <div
                  v-for="book in dueSoonBooks"
                  :key="`soon-${book.id}`"
                  class="col-12 col-sm-6 col-md-4"
                >
                  <BookCard :book="book" compact @open="openBook" />
                </div>
              </div>

              <div v-if="!dueSoonBooks.length" class="text-body2 text-grey-7">
                Ближайших возвратов в эти три дня нет.
              </div>
            </q-tab-panel>
          </q-tab-panels>
        </q-card>

        <div class="text-caption text-grey-7 q-mt-md">
          Статистика считается по всему каталогу и не зависит от поиска
          и страницы таблицы. Даты возврата:
          <template v-if="overdueBooks.length">
            самая старая просрочка — {{ formatDate(overdueBooks[0].dueDate) }}.
          </template>
          <template v-else>просрочек нет.</template>
        </div>
      </template>
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 1080px;
  margin: 0 auto;
}

.summary-card {
  border-radius: 8px;
}

.panels {
  background: transparent;
}

.genre-list {
  max-width: 720px;
}

.genre-row + .genre-row {
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.genre-name {
  min-width: 120px;
}

.empty-panel {
  padding: 16px 0;
}

.not-loaded {
  padding: 24px 0;
}
</style>
