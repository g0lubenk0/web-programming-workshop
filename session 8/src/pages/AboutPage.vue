<script setup>
import { storeToRefs } from 'pinia'

import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
const { total, loaded } = storeToRefs(store)
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-xs">О курсе</h1>
      <div class="text-subtitle2 text-grey-7 q-mb-lg">
        Итоговый проект занятия 8: Vue 3, Quasar, Vue Router, Pinia и REST API
      </div>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <p class="q-mb-md">
            Это учебное приложение «Управление студентами». На занятии 7 список
            хранился в localStorage, теперь источник данных — сервер: учебный
            REST API на JSON Server читает и записывает
            <code>db.json</code>. Компоненты и Pinia-store остались знакомыми,
            изменился только способ получить и сохранить данные.
          </p>
          <p class="q-mb-none">
            Сейчас в списке {{ loaded ? total : '—' }} студентов. Записи
            вымышленные, персональных данных нет. Сервер — учебный: это
            не сервер для публикации приложения.
          </p>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Как устроен обмен данными
          </div>

          <q-list dense>
            <q-item>
              <q-item-section avatar>
                <q-icon name="widgets" color="primary" />
              </q-item-section>
              <q-item-section>
                <div>
                  Компонент Vue (страница или диалог) вызывает action store
                  и не знает про сеть
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="bolt" color="deep-orange" />
              </q-item-section>
              <q-item-section>
                <div>
                  Асинхронный action Pinia ждёт результат и обновляет state
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="cloud" color="teal" />
              </q-item-section>
              <q-item-section>
                <div>
                  <code>src/services/studentsApi.js</code> знает
                  <code>baseURL</code> и отправляет запрос через Axios
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="dns" color="grey-8" />
              </q-item-section>
              <q-item-section>
                <div>
                  JSON Server читает и изменяет <code>db.json</code>, сервер
                  остаётся источником истины
                </div>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Ресурс <code>/students</code>
          </div>

          <q-markup-table flat dense class="endpoints">
            <thead>
              <tr>
                <th class="text-left">Метод</th>
                <th class="text-left">URL</th>
                <th class="text-left">Что делает</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>GET</code></td>
                <td><code>/students</code></td>
                <td>загружает список при открытии приложения</td>
              </tr>
              <tr>
                <td><code>POST</code></td>
                <td><code>/students</code></td>
                <td>создаёт запись, id назначает сервер</td>
              </tr>
              <tr>
                <td><code>PATCH</code></td>
                <td><code>/students/:id</code></td>
                <td>меняет отдельные поля, например оценку</td>
              </tr>
              <tr>
                <td><code>DELETE</code></td>
                <td><code>/students/:id</code></td>
                <td>удаляет запись</td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Как устроен store
          </div>

          <q-list dense>
            <q-item>
              <q-item-section avatar>
                <q-icon name="inventory_2" color="primary" />
              </q-item-section>
              <q-item-section>
                <div>
                  <code>state</code> — массив <code>students</code>
                  и служебные флаги <code>loading</code>, <code>saving</code>,
                  <code>loaded</code>, <code>error</code>
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="functions" color="positive" />
              </q-item-section>
              <q-item-section>
                <div>
                  <code>getters</code> — <code>total</code>,
                  <code>average</code>, <code>passedCount</code>,
                  <code>failedCount</code>, <code>bestStudent</code>
                  и <code>busy</code>
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="sync" color="deep-orange" />
              </q-item-section>
              <q-item-section>
                <div>
                  <code>actions</code> — <code>loadStudents</code>,
                  <code>addStudent</code>, <code>updateStudent</code>,
                  <code>removeStudent</code>, <code>removeStudents</code>
                  и <code>raiseGrade</code>; все возвращают Promise
                </div>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Загрузка, ошибки и пустой список
          </div>
          <p class="text-body2 text-grey-8 q-mb-md">
            Пока идёт GET, таблица показывает встроенный индикатор, а главная
            и карточка — <code>q-spinner</code>. Если сервер недоступен,
            в макете появляется баннер с кнопкой «Обновить данные»: она
            повторяет только чтение, а не POST или DELETE. Окно сохранения
            закрывается лишь после успешного ответа, поэтому при ошибке форма
            остаётся открытой с введёнными значениями.
          </p>
          <div class="row q-gutter-xs">
            <q-chip dense square color="blue-1" text-color="primary">
              loading
            </q-chip>
            <q-chip dense square color="deep-orange-1" text-color="deep-orange-8">
              saving
            </q-chip>
            <q-chip dense square color="green-1" text-color="positive">
              loaded
            </q-chip>
            <q-chip dense square color="red-1" text-color="negative">
              error
            </q-chip>
          </div>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Страницы проекта
          </div>

          <div class="column q-gutter-sm items-start">
            <router-link :to="{ name: 'home' }">
              Главная — статистика, лучший студент и список
            </router-link>
            <router-link :to="{ name: 'students' }">
              Студенты — таблица, поиск, добавление, правка и удаление
            </router-link>
            <router-link :to="{ name: 'student', params: { id: 1 } }">
              Карточка студента №1 — оценка и повышение через PATCH
            </router-link>
          </div>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Два терминала
          </div>
          <p class="text-body2 text-grey-8 q-mb-sm">
            Учебный сервер и приложение запускаются отдельно:
          </p>
          <pre class="terminal">npm run api
npm run dev</pre>
          <p class="text-caption text-grey-7 q-mb-none">
            Первая команда поднимает JSON Server на порту 3000, вторая —
            Quasar на 9000. Оба окна терминала оставляем открытыми.
          </p>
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

.endpoints th {
  font-weight: 600;
}

.terminal {
  background: #263238;
  color: #eceff1;
  border-radius: 6px;
  padding: 12px 14px;
  margin: 0 0 8px;
  font-size: 13px;
}
</style>
