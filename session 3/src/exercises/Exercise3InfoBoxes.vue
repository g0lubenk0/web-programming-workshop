<script setup>
import InfoBox from '../components/InfoBox.vue'
</script>

<template>
  <div class="info-boxes">
    <div class="case">
      <p class="case-label">1. Без заголовка и подвала</p>
      <InfoBox>
        <p>
          Передано только содержимое: заголовок показывает значение по умолчанию
          «Информация», подвал не выводится совсем.
        </p>
      </InfoBox>
    </div>

    <div class="case">
      <p class="case-label">2. Только с заголовком</p>
      <InfoBox>
        <template #header>Расписание</template>
        <p>Занятие 3: компоненты и связь между ними. Подвала нет, поэтому пустой блок не занимает место.</p>
      </InfoBox>
    </div>

    <div class="case">
      <p class="case-label">3. С заголовком и подвалом</p>
      <InfoBox>
        <template #header>Экзамен</template>
        <p>Практическая работа: собрать страницу из компонентов с props и событиями.</p>
        <template #footer>Повторная попытка через неделю.</template>
      </InfoBox>
    </div>
  </div>
</template>

<style scoped>
.case-label {
  margin: 0 0 6px;
  color: #4a5f69;
  font-size: 0.9rem;
}
</style>
