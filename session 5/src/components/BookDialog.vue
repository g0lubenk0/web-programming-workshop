<script setup>
import { nextTick, reactive, ref, watch } from 'vue'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({

  book: { type: Object, default: null },
})

const emit = defineEmits(['save'])

const GENRES = ['Роман', 'Фантастика', 'Детектив', 'Наука', 'История', 'Поэзия']

const formRef = ref(null)
const form = reactive({ title: '', genre: null, pages: '' })

watch(show, async (isOpen) => {
  if (!isOpen) return

  form.title = props.book ? props.book.title : ''
  form.genre = props.book ? props.book.genre : null
  form.pages = props.book ? props.book.pages : ''

  await nextTick()
  formRef.value?.resetValidation()
})

const titleRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа',
]

const genreRules = [
  (val) => Boolean(val) || 'Выберите жанр',
]

const pagesRules = [
  (val) => (val !== '' && val !== null) || 'Введите количество страниц',
  (val) =>
    (Number.isInteger(Number(val)) && Number(val) >= 1 && Number(val) <= 5000) ||
    'Целое число от 1 до 5000',
]

function onSubmit() {
  emit('save', {
    title: form.title.trim(),
    genre: form.genre,
    pages: Number(form.pages),
  })

  show.value = false
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card class="book-dialog" style="min-width: 340px">
      <q-card-section>
        <div class="text-h6">
          {{ book ? 'Редактирование книги' : 'Новая книга' }}
        </div>
      </q-card-section>

      <q-form ref="formRef" greedy @submit="onSubmit">
        <q-card-section class="q-gutter-md">
          <q-input
            v-model="form.title"
            class="title-input"
            label="Название"
            outlined
            autofocus
            lazy-rules
            :rules="titleRules"
          />

          <q-select
            v-model="form.genre"
            class="genre-input"
            :options="GENRES"
            label="Жанр"
            outlined
            lazy-rules
            :rules="genreRules"
          />

          <q-input
            v-model="form.pages"
            class="pages-input"
            label="Страниц"
            type="number"
            outlined
            lazy-rules
            :rules="pagesRules"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Отмена" v-close-popup />
          <q-btn
            class="save-btn"
            color="primary"
            label="Сохранить"
            type="submit"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>
