<script setup>

const contacts = [
  {
    id: 'email',
    title: 'Почта',
    value: 'student.management@example.com',
    icon: 'mail',
    color: 'primary',
  },
  {
    id: 'phone',
    title: 'Телефон',
    value: '+7 (495) 123-45-67',
    icon: 'phone',
    color: 'secondary',
  },
]
</script>

<template>
  <q-page padding>
    <div class="page">
      <h1 class="text-h5 q-mt-none q-mb-md">Контакты</h1>

      <p class="text-grey-7 q-mt-none q-mb-md">
        Напишите или позвоните: отвечаем по будням с 10:00 до 19:00.
      </p>

      <q-list class="contacts" bordered separator>
        <q-item v-for="c in contacts" :key="c.id">
          <q-item-section avatar>
            <q-icon :name="c.icon" :color="c.color" size="md" />
          </q-item-section>

          <q-item-section>
            <q-item-label>{{ c.title }}</q-item-label>
            <q-item-label caption>{{ c.value }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </div>
  </q-page>
</template>

<style scoped>
.page {
  max-width: 560px;
  margin: 0 auto;
}
</style>
