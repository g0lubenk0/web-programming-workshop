<script setup>
import { ref } from 'vue'

const subscribed = ref(false)
const letterSent = ref(false)

const profile = {
  name: 'Голубев Артем',
  specialty: 'Фронтенд-разработчик',
  skills: ['Vue', 'JavaScript', 'CSS'],
}

function toggleSubscribe() {
  subscribed.value = !subscribed.value

  letterSent.value = false
}
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-md">Профиль</h1>

      <q-card class="profile" flat bordered>
        <q-card-section class="row items-center no-wrap">
          <q-avatar size="56px" color="primary" text-color="white" icon="person" />

          <div class="q-ml-md">
            <div class="text-h6">{{ profile.name }}</div>
            <div class="text-subtitle2 text-grey-7">{{ profile.specialty }}</div>
          </div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <div class="text-caption text-grey-7 q-mb-sm">Навыки</div>
          <div class="row q-gutter-xs skills">
            <q-badge
              v-for="skill in profile.skills"
              :key="skill"
              color="primary"
              :label="skill"
            />
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions class="q-pa-md q-gutter-sm">
          <q-btn
            class="subscribe"
            :color="subscribed ? 'positive' : 'primary'"
            :icon="subscribed ? 'check' : 'notifications'"
            :label="subscribed ? 'Вы подписаны' : 'Подписаться'"
            no-caps
            @click="toggleSubscribe"
          />
          <q-btn
            class="write"
            flat
            color="primary"
            icon="mail"
            label="Написать"
            no-caps
            @click="letterSent = true"
          />
        </q-card-actions>
      </q-card>

      <q-banner v-if="letterSent" rounded class="letter bg-positive text-white q-mt-md">
        Письмо отправлено: {{ profile.name }} получит его на почту.
      </q-banner>
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 420px;
  margin: 0 auto;
}
</style>
