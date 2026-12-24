<script setup>
import { storeToRefs } from 'pinia'

import { API_URL } from '../api/index.js'
import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
const { total, loaded } = storeToRefs(store)
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-md">О проекте</h1>

      <p>
        Это учебное приложение со списком студентов. Данные приходят
        с учебного REST API на JSON Server: запросы идут через отдельный
        модуль, а Pinia-store хранит общий список для всех страниц.
      </p>

      <p>
        Список студентов сам выбирает представление по ширине экрана:
        до 600 px это компактный <code>q-list</code>, от 600 до 1023 px —
        карточки, а от 1024 px — привычная таблица <code>q-table</code>.
        Все три варианта работают с одним массивом из store, поэтому
        поиск и действия не дублируют данные.
      </p>

      <p>
        В карточке студента две вкладки, а активная вкладка сохраняется
        в query-параметре <code>?tab=</code>. Форма добавления разбита
        на пошаговый <code>q-stepper</code>: личные данные → учебные
        данные → подтверждение. Тема оформления переключается в меню
        с иконкой солнца или луны и запоминается в <code>localStorage</code>.
      </p>

      <p>
        Сейчас в списке {{ loaded ? total : '—' }} студентов. Для запуска
        нужны два терминала: <code>npm run api</code> и
        <code>npm run dev</code>. Вход учебный:
        <code>teacher</code> / <code>12345</code>.
      </p>

      <p>
        Production-сборка командой <code>npm run build</code> складывает
        минифицированные JS и CSS с хешами в именах в <code>dist/spa</code>.
        Адрес API задаётся переменной <code>API_URL</code> при сборке;
        сейчас приложение обращается к
        <code class="api-url">{{ API_URL }}</code>. Маршрутизация использует
        <code>createWebHashHistory</code>, поэтому прямые ссылки вида
        <code>#/students/2?tab=history</code> работают на GitHub Pages
        без серверного SPA fallback.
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
