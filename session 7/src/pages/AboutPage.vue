<script setup>
import { storeToRefs } from 'pinia'

import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
const { total } = storeToRefs(store)
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-xs">О курсе</h1>
      <div class="text-subtitle2 text-grey-7 q-mb-lg">
        Итоговый проект занятия 7: Vue 3, Quasar, Vue Router и Pinia
      </div>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <p class="q-mb-md">
            Это учебное приложение «Управление студентами». На занятии 6
            страницы работали с копиями одного массива, поэтому изменение
            оценки в таблице не было видно в карточке студента. Теперь список
            хранится в Pinia-store: главная, таблица и карточка читают и
            меняют одни и те же данные.
          </p>
          <p class="q-mb-none">
            В списке {{ total }} студентов. Записи вымышленные, серверных
            запросов нет: список сохраняется в localStorage браузера под
            ключом <code>students</code>.
          </p>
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
                  <code>state</code> — массив <code>students</code> из трёх
                  полей: <code>id</code>, <code>name</code>, <code>grade</code>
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
                  <code>failedCount</code> и <code>bestStudent</code>
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="bolt" color="deep-orange" />
              </q-item-section>
              <q-item-section>
                <div>
                  <code>actions</code> — <code>addStudent</code>,
                  <code>updateStudent</code>, <code>removeStudent</code>,
                  <code>removeStudents</code> и <code>raiseGrade</code>
                </div>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="save" color="grey-8" />
              </q-item-section>
              <q-item-section>
                <div>
                  <code>useLocalStorage</code> читает список при запуске
                  и сохраняет при каждом изменении
                </div>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 text-weight-medium q-mb-sm">
            Как это работает
          </div>
          <p class="text-body2 text-grey-8 q-mb-md">
            В компонентах store получают через <code>useStudentsStore()</code>.
            Если нужны отдельные refs для state и getters, используется
            <code>storeToRefs()</code>: обычная деструктуризация потеряла бы
            реактивность. Actions вызываются как обычные методы — например,
            <code>store.addStudent()</code>.
          </p>
          <p class="text-body2 text-grey-8 q-mb-none">
            В <code>quasar.config.js</code> подключены плагины
            <code>Notify</code> и <code>Dialog</code>: они нужны для
            уведомлений и подтверждения удаления.
          </p>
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
              Студенты — таблица, поиск, добавление и удаление
            </router-link>
            <router-link :to="{ name: 'student', params: { id: 1 } }">
              Карточка студента №1 — оценка и кнопка «Повысить»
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
