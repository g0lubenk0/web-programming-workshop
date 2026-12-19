<script setup>
import { storeToRefs } from 'pinia'

import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
const { total, loaded } = storeToRefs(store)
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-md">О проекте</h1>

      <p>
        Это учебное приложение со списком студентов. Данные больше
        не хранятся в браузере: их отдаёт учебный REST API на JSON Server.
        Запросы идут через Axios, а Pinia-store ждёт ответ и обновляет
        список на страницах.
      </p>

      <p>
        Вход в приложение учебный: логин и пароль проверяются по списку
        пользователей из <code>db.json</code>. Без него не открываются
        главная, список студентов и карточка. В форме студента теперь есть
        группа, дата поступления и статус обучения, а у статусов
        «отчислен» и «академический отпуск» свои обязательные поля.
      </p>

      <p>
        Сейчас в списке {{ loaded ? total : '—' }} студентов. Для запуска
        нужны два терминала: <code>npm run api</code> и
        <code>npm run dev</code>.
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
