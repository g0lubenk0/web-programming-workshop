<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-md">О проекте</h1>

      <p>
        Это каталог книг библиотеки. Можно добавить книгу, отредактировать
        её, удалить, выдать читателю и вернуть обратно в фонд. У каждой
        записи есть название, автор, жанр, год, количество страниц, рейтинг
        и данные о выдаче.
      </p>

      <p>
        Каталог сделан на Vue 3 и Quasar. Данные хранятся в Pinia и
        загружаются с учебного JSON Server через Axios. Вход в приложение
        учебный: логин и пароль проверяет store, а не сервер.
      </p>

      <p>
        На главной есть статистика по фонду, в каталоге — таблица с поиском
        и фильтрами, а на странице книги — подробности и действия.
      </p>

      <div class="row q-gutter-sm q-mt-md">
        <q-btn
          color="primary"
          icon="menu_book"
          label="В каталог"
          no-caps
          :to="{ name: 'catalog' }"
        />
        <q-btn
          flat
          color="grey-8"
          icon="home"
          label="На главную"
          no-caps
          :to="{ name: 'home' }"
        />
      </div>
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 720px;
  margin: 0 auto;
}

p {
  line-height: 1.6;
}
</style>
