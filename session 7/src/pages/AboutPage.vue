<script setup>
import { storeToRefs } from 'pinia'

import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
const { total } = storeToRefs(store)
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-md">О проекте</h1>

      <p>
        Это учебное приложение со списком студентов. Данные хранятся
        в Pinia, поэтому главная, таблица и карточка студента работают
        с одним и тем же списком. Изменение оценки сразу видно везде.
      </p>

      <p>
        Сейчас в списке {{ total }} студентов. Записи вымышленные,
        а список сохраняется в localStorage, чтобы не пропадать после
        обновления страницы.
      </p>

      <q-btn
        class="to-home q-mt-md"
        color="primary"
        icon="home"
        label="На главную"
        no-caps
        :to="{ name: 'home' }"
      />
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 720px;
  margin: 0 auto;
}
</style>
