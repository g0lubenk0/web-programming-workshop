<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-md">О проекте</h1>

      <p class="q-mt-none q-mb-md">
        Учебное приложение для курса по разработке интерфейсов. Итоговый проект
        занятия 4 — система управления студентами, собранная из компонентов Quasar.
      </p>

      <q-card flat bordered class="q-mb-md">
        <q-list>
          <q-item>
            <q-item-section avatar>
              <q-icon name="widgets" color="primary" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Quasar</q-item-label>
              <q-item-label caption>Версия фреймворка: {{ $q.version }}</q-item-label>
            </q-item-section>
          </q-item>

          <q-item>
            <q-item-section avatar>
              <q-icon name="route" color="primary" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Маршруты</q-item-label>
              <q-item-label caption>Режим hash: адреса вида /#/about</q-item-label>
            </q-item-section>
          </q-item>

          <q-item>
            <q-item-section avatar>
              <q-icon name="layers" color="primary" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Страницы</q-item-label>
              <q-item-label caption>Один макет и шесть страниц</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card>

      <q-btn color="primary" label="К списку студентов" to="/" no-caps />
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 720px;
  margin: 0 auto;
}
</style>
