<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-md">О проекте</h1>

      <p>
        Это учебное приложение со списком студентов. Оно собрано на Quasar:
        общий макет с шапкой и боковым меню, страницы с маршрутами и готовые
        компоненты вместо самодельных кнопок и полей.
      </p>

      <p>
        На главной можно добавить студента, посмотреть статистику и изменить
        оценку. Остальные страницы — упражнения с контактами, профилем,
        формой регистрации и сеткой курсов.
      </p>

      <q-btn
        class="to-home q-mt-md"
        color="primary"
        icon="home"
        label="К списку студентов"
        no-caps
        to="/"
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
