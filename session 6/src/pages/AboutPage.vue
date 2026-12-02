<script setup>
import { students } from '../data/students'
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-xs">О курсе</h1>
      <div class="text-subtitle2 text-grey-7 q-mb-lg">
        Итоговый проект занятия 6: SPA на Vue 3, Quasar и Vue Router
      </div>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <p class="q-mb-md">
            Это учебное приложение «Управление студентами». Оно показывает,
            как из отдельных компонентов собрать настоящее одностраничное
            приложение: пользователь переходит между страницами, адрес
            в строке браузера меняется, а полной перезагрузки не происходит.
          </p>
          <p class="q-mb-none">
            В списке {{ students.length }} студентов. Данные статические — они
            лежат в <code>src/data/students.js</code>, поэтому список и карточка
            всегда показывают одного и того же студента.
          </p>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Что реализовано
          </div>

          <q-list dense>
            <q-item>
              <q-item-section avatar>
                <q-icon name="check_circle" color="positive" />
              </q-item-section>
              <q-item-section>
                <div>
                  Макет <code>MainLayout.vue</code>: шапка, боковое меню
                  и <code>&lt;router-view&gt;</code>
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="check_circle" color="positive" />
              </q-item-section>
              <q-item-section>
                <div>
                  Маршруты <code>/</code>, <code>/students</code>,
                  <code>/students/:id</code>, <code>/about</code>
                  и страница 404
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="check_circle" color="positive" />
              </q-item-section>
              <q-item-section>
                <div>
                  Параметр <code>:id</code> в адресе и его чтение
                  через <code>useRoute()</code>
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="check_circle" color="positive" />
              </q-item-section>
              <q-item-section>
                <div>
                  Программная навигация: <code>router.push()</code>,
                  <code>router.replace()</code>, кнопки «Предыдущий»
                  и «Следующий»
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="check_circle" color="positive" />
              </q-item-section>
              <q-item-section>
                <div>
                  Поиск по таблице через <code>computed</code> и
                  query-параметр <code>?q=</code>
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="check_circle" color="positive" />
              </q-item-section>
              <q-item-section>
                <div>
                  Несуществующий ID: сообщение об ошибке и авто-возврат
                  к списку через 3 секунды
                </div>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Страницы проекта
          </div>

          <div class="column q-gutter-sm items-start">
            <router-link :to="{ name: 'home' }">Главная — сводка и список</router-link>
            <router-link :to="{ name: 'students' }">
              Студенты — таблица и поиск
            </router-link>
            <router-link :to="{ name: 'student', params: { id: 1 } }">
              Карточка студента №1
            </router-link>
          </div>
        </q-card-section>
      </q-card>

      <q-btn
        class="to-home"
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
  max-width: 1080px;
  margin: 0 auto;
}
</style>
