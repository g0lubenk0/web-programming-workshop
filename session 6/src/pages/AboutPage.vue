<script setup>
import { students } from '../data/students'
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-md">О проекте</h1>

      <p>
        Это учебное приложение со списком студентов. Здесь есть главная
        страница, таблица с поиском, карточка студента и страница 404.
        Переходы между ними идут через Vue Router, поэтому страница
        не перезагружается.
      </p>

      <p>
        В списке {{ students.length }} студентов. Данные лежат
        в <code>src/data/students.js</code>, поэтому таблица и карточка
        показывают одни и те же записи.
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
