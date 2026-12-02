<script setup>
import { nextTick, reactive, ref, watch } from 'vue'

import {
  GENRES,
  LOAN_DAYS,
  MAX_LOAN_DAYS,
  MAX_PAGES,
  MIN_YEAR,
} from '../constants'
import { addDays, formatDate, isoToday } from '../composables/useBookStatus'
import RatingStars from './RatingStars.vue'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  book: { type: Object, default: null },

  saving: { type: Boolean, default: false },

  presetIssued: { type: Boolean, default: false },
})

const emit = defineEmits(['save'])

const formRef = ref(null)

function blankForm() {
  return {
    title: '',
    author: '',
    genre: null,
    year: null,
    pages: null,
    rating: 3,
    issued: false,
    borrower: '',
    dueDate: '',
  }
}

const form = reactive(blankForm())

const currentYear = new Date().getFullYear()
const maxDueDate = addDays(isoToday(), MAX_LOAN_DAYS)
const suggestedDueDate = addDays(isoToday(), LOAN_DAYS)

watch(show, async (isOpen) => {
  if (!isOpen) return

  const source = props.book

  form.title = source?.title ?? ''
  form.author = source?.author ?? ''
  form.genre = source?.genre ?? null
  form.year = source?.year ?? null
  form.pages = source?.pages ?? null
  form.rating = Number(source?.rating) > 0 ? Number(source.rating) : 3
  form.issued = Boolean(source?.issued) || props.presetIssued
  form.borrower = source?.borrower ?? ''
  form.dueDate = source?.dueDate ?? ''

  if (form.issued && !form.dueDate) form.dueDate = suggestedDueDate

  await nextTick()
  formRef.value?.resetValidation()
})

watch(
  () => form.issued,
  (issued) => {
    if (issued) {
      if (!form.dueDate) form.dueDate = suggestedDueDate
    } else {
      form.borrower = ''
      form.dueDate = ''
    }
  }
)

const titleRules = [
  (val) => Boolean(val && String(val).trim()) || 'Введите название книги',
  (val) => String(val).trim().length >= 2 || 'Минимум 2 символа',
  (val) => String(val).trim().length <= 80 || 'Не больше 80 символов',
]

const authorRules = [
  (val) => Boolean(val && String(val).trim()) || 'Введите автора',
  (val) =>
    /^[А-Яа-яЁёA-Za-z\s.'-]+$/.test(String(val).trim()) ||
    'Только буквы, пробел, точка и дефис',
]

const genreRules = [(val) => Boolean(val) || 'Выберите жанр']

const yearRules = [
  (val) => (val !== '' && val !== null) || 'Укажите год издания',
  (val) => Number(val) >= MIN_YEAR || `Не раньше ${MIN_YEAR} года`,
  (val) => Number(val) <= currentYear || `Не позже ${currentYear} года`,
]

const pagesRules = [
  (val) => (val !== '' && val !== null) || 'Укажите количество страниц',
  (val) => Number(val) >= 1 || 'Минимум одна страница',
  (val) => Number(val) <= MAX_PAGES || `Не больше ${MAX_PAGES} страниц`,
]

const borrowerRules = [
  (val) =>
    !form.issued || Boolean(val && String(val).trim()) || 'Укажите читателя',
  (val) =>
    !form.issued ||
    String(val).trim().length >= 2 ||
    'Минимум 2 символа',
]

const dueDateRules = [
  (val) =>
    !form.issued || Boolean(val) || 'Для выданной книги укажите дату возврата',
  (val) =>
    !form.issued ||
    !val ||
    String(val) >= isoToday() ||
    String(val) === String(props.book?.dueDate ?? '') ||
    'Дата возврата не может быть в прошлом',
  (val) =>
    !form.issued ||
    !val ||
    String(val) <= maxDueDate ||
    `Дата возврата — не позже ${formatDate(maxDueDate)}`,
]

function dateOptions(date) {
  const iso = String(date).replace(/\//g, '-')

  if (iso === String(props.book?.dueDate ?? '')) return true

  return iso >= isoToday() && iso <= maxDueDate
}

function onSubmit() {
  if (props.saving) return

  emit('save', {
    title: form.title.trim(),
    author: form.author.trim(),
    genre: form.genre,
    year: Number(form.year),
    pages: Number(form.pages),
    rating: Number(form.rating) || 0,
    issued: form.issued,

    borrower: form.issued ? form.borrower.trim() : null,
    dueDate: form.issued ? form.dueDate : null,
  })
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card class="book-dialog" style="width: 620px; max-width: 94vw">
      <q-card-section class="q-pb-none">
        <div class="text-h6">
          {{ book ? 'Редактирование книги' : 'Новая книга' }}
        </div>
        <div class="text-caption text-grey-7">
          {{
            book
              ? `ID ${book.id} · изменения уйдут на сервер через PATCH`
              : 'Запись будет создана запросом POST'
          }}
        </div>
      </q-card-section>

      <q-form ref="formRef" greedy @submit="onSubmit">
        <q-card-section class="q-gutter-sm">
          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-input
                v-model="form.title"
                class="field-title"
                label="Название"
                outlined
                autofocus
                lazy-rules
                :rules="titleRules"
                :disable="saving"
                :maxlength="80"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.author"
                class="field-author"
                label="Автор"
                outlined
                lazy-rules
                :rules="authorRules"
                :disable="saving"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.genre"
                class="field-genre"
                :options="GENRES"
                label="Жанр"
                outlined
                lazy-rules
                :rules="genreRules"
                :disable="saving"
                options-cover
              />
            </div>

            <div class="col-6 col-sm-4">
              <q-input
                v-model="form.year"
                class="field-year"
                label="Год издания"
                type="number"
                outlined
                lazy-rules
                :rules="yearRules"
                :disable="saving"
              />
            </div>

            <div class="col-6 col-sm-4">
              <q-input
                v-model="form.pages"
                class="field-pages"
                label="Страниц"
                type="number"
                outlined
                lazy-rules
                :rules="pagesRules"
                :disable="saving"
              />
            </div>

            <div class="col-12 col-sm-4">
              <div class="text-caption text-grey-7">Оценка</div>
              <RatingStars
                v-model="form.rating"
                class="field-rating"
                :readonly="saving"
                size="1.7em"
                show-value
              />
            </div>

            <div class="col-12">
              <q-toggle
                v-model="form.issued"
                class="field-issued"
                color="primary"
                :disable="saving"
                label="Книга выдана читателю"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.borrower"
                class="field-borrower"
                label="Кому выдана"
                outlined
                lazy-rules
                :rules="borrowerRules"
                :disable="saving || !form.issued"
                :hint="form.issued ? '' : 'Поле нужно только для выданной книги'"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.dueDate"
                class="field-due"
                label="Дата возврата"
                outlined
                mask="####-##-##"
                lazy-rules
                :rules="dueDateRules"
                :disable="saving || !form.issued"
                :hint="form.issued ? `Формат ГГГГ-ММ-ДД · не позже ${formatDate(maxDueDate)}` : 'Дата нужна только для выданной книги'"
              >
                <template #append>
                  <q-icon
                    name="event"
                    class="cursor-pointer"
                    :class="{ 'text-grey-5': !form.issued }"
                  >
                    <q-popup-proxy
                      v-if="form.issued && !saving"
                      cover
                      transition-show="scale"
                      transition-hide="scale"
                    >
                      <q-date
                        v-model="form.dueDate"
                        mask="YYYY-MM-DD"
                        :options="dateOptions"
                        color="primary"
                      />
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </div>

            <div v-if="form.issued" class="col-12">
              <q-banner class="bg-blue-1 text-primary" rounded>
                <template #avatar>
                  <q-icon name="info" />
                </template>
                Пока книга числится за читателем, в фонде она недоступна.
                Вернуть её можно кнопкой на странице книги.
              </q-banner>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="q-pt-none">
          <q-btn flat label="Отмена" v-close-popup :disable="saving" no-caps />
          <q-btn
            class="save-btn"
            color="primary"
            label="Сохранить"
            type="submit"
            no-caps
            :loading="saving"
            :disable="saving"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.book-dialog {
  border-radius: 10px;
}

.field-rating {
  margin-top: 4px;
}
</style>
